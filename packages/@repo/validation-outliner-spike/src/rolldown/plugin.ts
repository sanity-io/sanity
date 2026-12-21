import fs from 'node:fs'
import path from 'node:path'

import {type Plugin} from 'rolldown'

import {isForbiddenUiSpecifier} from '../outliner/globals'
import {outlineModule, VALIDATION_CHUNK_SUFFIX} from '../outliner/outlineModule'
import {analyzeModuleScope, inferOxcLang} from '../outliner/scope'
import {
  type OutlinerDiagnostic,
  type OutlineModuleOptions,
  type OutlineModuleResult,
} from '../outliner/types'
import {generateWorkerRunnerCode} from '../runtime/workerEntryTemplate'

export const VALIDATION_SCHEMA_SUFFIX = '?sanity-validation-schema'
export const VIRTUAL_VALIDATION_ENTRY = '__virtual_sanity_validation_entry__.mjs'
export const VIRTUAL_WORKER_ENTRY = '__virtual_sanity_worker_entry__.mjs'
const MANIFEST_TOKEN = '__SANITY_VALIDATION_MANIFEST_TOKEN__'

const SOURCE_EXTENSIONS = ['.ts', '.tsx', '.mts', '.js', '.jsx', '.mjs']

function stripQuery(id: string): string {
  const q = id.indexOf('?')
  return q === -1 ? id : id.slice(0, q)
}

export function resolveLocalFileOnDisk(fromFile: string, specifier: string): string | undefined {
  if (!specifier.startsWith('.')) {
    return undefined
  }
  const dir = path.dirname(stripQuery(fromFile))
  const candidate = path.resolve(dir, specifier)
  if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
    return candidate
  }
  for (const ext of SOURCE_EXTENSIONS) {
    const withExt = `${candidate}${ext}`
    if (fs.existsSync(withExt) && fs.statSync(withExt).isFile()) {
      return withExt
    }
  }
  for (const ext of SOURCE_EXTENSIONS) {
    const indexFile = path.join(candidate, `index${ext}`)
    if (fs.existsSync(indexFile) && fs.statSync(indexFile).isFile()) {
      return indexFile
    }
  }
  return undefined
}

export function createOutlinerDiskOptions(
  overrides: OutlineModuleOptions = {},
): OutlineModuleOptions {
  return {
    resolveRelativeFile: resolveLocalFileOnDisk,
    readFile: (filePath) => {
      try {
        return fs.readFileSync(filePath, 'utf8')
      } catch {
        return undefined
      }
    },
    ...overrides,
  }
}

export interface ValidationManifestEntry {
  file: string
  chunkId: string
  sites: Array<{
    exportName: string
    kind: string
    fieldPathHint: string
    liftedParams: string[]
    freeModuleBindings: string[]
  }>
  slicedImports: Array<{source: string; names: string[]}>
  slicedDeclarations: string[]
}

export interface ValidationManifest {
  mode: 'studio' | 'validation-only'
  schemaEntry: string
  entries: ValidationManifestEntry[]
  diagnostics: OutlinerDiagnostic[]
}

export interface SanityValidationOutlinerPluginOptions {
  mode: 'studio' | 'validation-only'
  schemaEntry: string
  schemaRootDir?: string
  packageAnchorDir?: string
  strict?: boolean
  outlinerOptions?: OutlineModuleOptions
  /** Optional shared state populated during the build. */
  stateOut?: {
    results: Map<string, OutlineModuleResult>
    diagnostics: OutlinerDiagnostic[]
  }
}

function isUserSchemaFile(id: string, schemaRootDir: string): boolean {
  const clean = stripQuery(id)
  if (clean.includes('/node_modules/') || clean.includes('\\node_modules\\')) {
    return false
  }
  const rel = path.relative(schemaRootDir, clean)
  if (rel.startsWith('..') || path.isAbsolute(rel)) {
    return false
  }
  return SOURCE_EXTENSIONS.some((ext) => clean.endsWith(ext))
}

function formatDiagnosticsError(diagnostics: OutlinerDiagnostic[]): Error {
  const lines = diagnostics.map(
    (d) =>
      `[${d.code}] ${d.file}:${d.line}:${d.column} — ${d.message}${d.suggestion ? ` (${d.suggestion})` : ''}`,
  )
  return new Error(
    `Sanity validation outliner found ${diagnostics.length} non-extractable error(s):\n${lines.join('\n')}`,
  )
}

export function sanityValidationOutlinerPlugin(
  options: SanityValidationOutlinerPluginOptions,
): Plugin {
  const schemaEntryAbs = path.resolve(options.schemaEntry)
  const schemaRootDir = path.resolve(options.schemaRootDir ?? path.dirname(schemaEntryAbs))
  const anchorDir = path.resolve(options.packageAnchorDir ?? process.cwd())
  const validationEntryAbs = path.join(anchorDir, VIRTUAL_VALIDATION_ENTRY)
  const workerEntryAbs = path.join(anchorDir, VIRTUAL_WORKER_ENTRY)
  const strict = options.strict ?? options.mode === 'validation-only'
  const outlinerOpts = createOutlinerDiskOptions(options.outlinerOptions)

  const results = options.stateOut?.results ?? new Map<string, OutlineModuleResult>()
  const collectedDiagnostics = options.stateOut?.diagnostics ?? []
  const recordedDiagnosticKeys = new Set<string>()

  function getOrOutline(cleanFilePath: string, sourceOverride?: string): OutlineModuleResult {
    const existing = results.get(cleanFilePath)
    if (existing) {
      return existing
    }
    const source = sourceOverride ?? fs.readFileSync(cleanFilePath, 'utf8')
    const res = outlineModule(cleanFilePath, source, outlinerOpts)
    results.set(cleanFilePath, res)

    for (const diag of res.diagnostics) {
      const key = `${diag.code}:${diag.file}:${diag.line}:${diag.column}:${diag.bindingName ?? ''}`
      if (!recordedDiagnosticKeys.has(key)) {
        recordedDiagnosticKeys.add(key)
        collectedDiagnostics.push(diag)
      }
    }

    if (strict) {
      assertNoSkippedValidation(res)
    }

    return res
  }

  // A Studio build may leave a callback that cannot be outlined in place, but a validation-only
  // or worker projection built from the same module would silently drop the tainted type and
  // stop validating it.
  function assertNoSkippedValidation(res: OutlineModuleResult): void {
    const errors = res.diagnostics.filter((d) => d.severity === 'error')
    if (errors.length > 0) {
      throw formatDiagnosticsError(errors)
    }
  }

  function buildManifest(): ValidationManifest {
    const entries: ValidationManifestEntry[] = []
    for (const res of results.values()) {
      if (res.sites.length === 0) continue
      entries.push({
        file: path.relative(schemaRootDir, res.filePath),
        chunkId: path.relative(schemaRootDir, res.chunkId),
        sites: res.sites.map((s) => ({
          exportName: s.exportName,
          kind: s.kind,
          fieldPathHint: s.fieldPathHint,
          liftedParams: s.liftedParams,
          freeModuleBindings: s.freeModuleBindings,
        })),
        slicedImports: res.slicedImports,
        slicedDeclarations: res.slicedDeclarations,
      })
    }
    return {
      mode: options.mode,
      schemaEntry: path.relative(schemaRootDir, schemaEntryAbs),
      entries,
      diagnostics: [...collectedDiagnostics],
    }
  }

  function hasNamedSchemaTypesExport(): boolean {
    const entrySource = fs.readFileSync(schemaEntryAbs, 'utf8')
    const entryScope = analyzeModuleScope(schemaEntryAbs, entrySource)
    return (
      entryScope.declarations.some((d) => d.isExported && d.exportNames.includes('schemaTypes')) ||
      /\bexport\s+\{[^}]*\bschemaTypes\b/.test(entrySource) ||
      /\bexport\s+\*\s+from\b/.test(entrySource)
    )
  }

  return {
    name: 'sanity-validation-outliner',

    async resolveId(source, importer) {
      if (source === VIRTUAL_VALIDATION_ENTRY || source === validationEntryAbs) {
        return validationEntryAbs
      }
      if (source === VIRTUAL_WORKER_ENTRY || source === workerEntryAbs) {
        return workerEntryAbs
      }

      // Resolve virtual `?sanity-validation-chunk` relative to importer
      if (source.endsWith(VALIDATION_CHUNK_SUFFIX)) {
        const rawTarget = source.slice(0, -VALIDATION_CHUNK_SUFFIX.length)
        if (importer) {
          const cleanImporter = stripQuery(importer)
          const resolved = await this.resolve(rawTarget, cleanImporter, {skipSelf: true})
          if (resolved) {
            return `${stripQuery(resolved.id)}${VALIDATION_CHUNK_SUFFIX}`
          }
          const diskResolved = resolveLocalFileOnDisk(cleanImporter, rawTarget)
          if (diskResolved) {
            return `${diskResolved}${VALIDATION_CHUNK_SUFFIX}`
          }
        }
        return `${path.resolve(rawTarget)}${VALIDATION_CHUNK_SUFFIX}`
      }

      // Resolve virtual `?sanity-validation-schema` explicitly
      if (source.endsWith(VALIDATION_SCHEMA_SUFFIX)) {
        const rawTarget = source.slice(0, -VALIDATION_SCHEMA_SUFFIX.length)
        if (importer) {
          const cleanImporter = stripQuery(importer)
          const resolved = await this.resolve(rawTarget, cleanImporter, {skipSelf: true})
          if (resolved) {
            return `${stripQuery(resolved.id)}${VALIDATION_SCHEMA_SUFFIX}`
          }
        }
        return `${path.resolve(rawTarget)}${VALIDATION_SCHEMA_SUFFIX}`
      }

      // Inside an outlined validation chunk, resolve relative/bare specifiers as if from owner file
      if (importer?.endsWith(VALIDATION_CHUNK_SUFFIX)) {
        const ownerFile = stripQuery(importer)
        const resolved = await this.resolve(source, ownerFile, {skipSelf: true})
        if (resolved) {
          return resolved
        }
      }

      // Inside a ?sanity-validation-schema module (used by Studio's companion worker entry),
      // keep relative schema imports within the ?sanity-validation-schema projection graph
      if (importer?.endsWith(VALIDATION_SCHEMA_SUFFIX)) {
        const ownerFile = stripQuery(importer)
        if (source.startsWith('.')) {
          const resolved = await this.resolve(source, ownerFile, {skipSelf: true})
          if (resolved) {
            const cleanTarget = stripQuery(resolved.id)
            if (isUserSchemaFile(cleanTarget, schemaRootDir)) {
              return `${cleanTarget}${VALIDATION_SCHEMA_SUFFIX}`
            }
            return resolved
          }
        }
        const resolved = await this.resolve(source, ownerFile, {skipSelf: true})
        if (resolved) {
          return resolved
        }
      }

      // In validation-only mode, guard against any unexpected UI/CSS package resolution
      if (options.mode === 'validation-only' && isForbiddenUiSpecifier(source)) {
        throw new Error(
          `[validation-only] Blocked forbidden UI/Studio import '${source}' requested from '${importer ?? '<entry>'}'.`,
        )
      }

      return null
    },

    load(id) {
      if (id === validationEntryAbs) {
        const schemaImportLine = hasNamedSchemaTypesExport()
          ? `import { schemaTypes } from ${JSON.stringify(schemaEntryAbs)};`
          : `import schemaTypes from ${JSON.stringify(schemaEntryAbs)};`

        const code = `import { Schema } from '@sanity/schema';
import { builtinTypes } from '@sanity/schema/_internal';
import { validateDocument, validateDocuments } from '@sanity/validation';
${schemaImportLine}

export { schemaTypes };

let cachedSchema = null;

export function getValidationSchema() {
  if (!cachedSchema) {
    const builtinSchema = Schema.compile({
      name: 'builtin',
      types: builtinTypes,
    });
    cachedSchema = Schema.compile({
      name: 'default',
      parent: builtinSchema,
      types: schemaTypes,
    });
  }
  return cachedSchema;
}

export function validate(opts) {
  return validateDocument({
    ...opts,
    schema: getValidationSchema(),
  });
}

export function validateBatch(opts) {
  return validateDocuments({
    ...opts,
    schema: getValidationSchema(),
  });
}

export const validationManifest = JSON.parse(${JSON.stringify(MANIFEST_TOKEN)});

export { Schema, builtinTypes, validateDocument, validateDocuments };
`
        return {code, moduleType: 'js'}
      }

      if (id === workerEntryAbs) {
        const workerSchemaImport = `${schemaEntryAbs}${VALIDATION_SCHEMA_SUFFIX}`
        return {
          code: generateWorkerRunnerCode(workerSchemaImport, hasNamedSchemaTypesExport()),
          moduleType: 'js',
        }
      }

      if (options.mode === 'studio') {
        const cleanId = stripQuery(id)
        if (cleanId.endsWith('.css') && fs.existsSync(cleanId)) {
          const cssSource = fs.readFileSync(cleanId, 'utf8')
          this.emitFile({
            type: 'asset',
            fileName: path.basename(cleanId),
            source: cssSource,
          })
          return {
            code: '/* CSS asset extracted for Studio bundle */\nexport default undefined;\n',
            moduleType: 'js',
          }
        }
      }

      if (id.endsWith(VALIDATION_CHUNK_SUFFIX)) {
        const ownerFile = stripQuery(id)
        const res = getOrOutline(ownerFile)
        if (!res.chunkCode) {
          return {code: 'export {};\n', moduleType: 'js'}
        }
        return {code: res.chunkCode, moduleType: 'ts'}
      }

      if (id.endsWith(VALIDATION_SCHEMA_SUFFIX)) {
        const ownerFile = stripQuery(id)
        const res = getOrOutline(ownerFile)
        assertNoSkippedValidation(res)
        return {code: res.validationOnlyCode, moduleType: 'ts'}
      }

      return null
    },

    transform(code, id) {
      if (
        id === validationEntryAbs ||
        id === workerEntryAbs ||
        id.endsWith(VALIDATION_CHUNK_SUFFIX) ||
        id.endsWith(VALIDATION_SCHEMA_SUFFIX)
      ) {
        return null
      }
      if (!isUserSchemaFile(id, schemaRootDir)) {
        return null
      }

      const cleanId = stripQuery(id)
      const res = getOrOutline(cleanId, code)

      if (options.mode === 'validation-only') {
        assertNoSkippedValidation(res)
        return {
          code: res.validationOnlyCode,
          moduleType: 'ts',
        }
      }

      // Studio mode: preserve full Studio module & TSX/TS, rewriting only outlined callsites
      if (!res.changed) {
        return null
      }
      return {
        code: res.studioCode,
        moduleType: inferOxcLang(cleanId),
      }
    },

    renderChunk(code) {
      if (!code.includes(MANIFEST_TOKEN)) {
        return null
      }
      const manifestJson = JSON.stringify(buildManifest())
      return {
        code: code.replaceAll(JSON.stringify(MANIFEST_TOKEN), JSON.stringify(manifestJson)),
      }
    },
  }
}
