import fs from 'node:fs'
import path from 'node:path'

import {type Plugin} from 'rolldown'

import {readSourceModule, SOURCE_FILE_EXTENSIONS} from '../outliner/analyzeClosure'
import {isForbiddenUiSpecifier} from '../outliner/globals'
import {outlineModule, VALIDATION_CHUNK_SUFFIX} from '../outliner/outlineModule'
import {analyzeModuleScope, getExportName, inferOxcLang} from '../outliner/scope'
import {
  type OutlinerDiagnostic,
  type OutlineModuleOptions,
  type OutlineModuleResult,
  type RemovedExports,
} from '../outliner/types'
import {generateWorkerRunnerCode} from '../runtime/workerEntryTemplate'
import {createSourceFileResolver, stripQuery} from './resolve'

export const VALIDATION_SCHEMA_SUFFIX = '?sanity-validation-schema'
export const VIRTUAL_VALIDATION_ENTRY = '__virtual_sanity_validation_entry__.mjs'
export const VIRTUAL_WORKER_ENTRY = '__virtual_sanity_worker_entry__.mjs'
const MANIFEST_TOKEN = '__SANITY_VALIDATION_MANIFEST_TOKEN__'

export function createOutlinerDiskOptions(
  overrides: OutlineModuleOptions = {},
  schemaRootDir?: string,
): OutlineModuleOptions {
  return {
    resolveSourceFile: createSourceFileResolver(schemaRootDir),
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
  skippedSites: Array<{
    kind: string
    fieldPathHint: string
    status: 'notEvaluated'
    reasons: string[]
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
  return SOURCE_FILE_EXTENSIONS.some((ext) => clean.endsWith(ext))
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

/**
 * Whether a module has an export, or `undefined` when it exports everything from a module that
 * cannot be read here.
 */
function hasExport(
  file: string,
  source: string,
  name: string,
  options: OutlineModuleOptions,
  visited = new Set<string>(),
): boolean | undefined {
  if (visited.has(file)) return false
  visited.add(file)
  const {declarations, program} = analyzeModuleScope(file, source)
  if (declarations.some((decl) => decl.isExported && decl.exportNames.includes(name))) return true

  let isUncertain = false
  for (const stmt of program.body) {
    if (stmt.type === 'ExportDefaultDeclaration' && name === 'default') return true
    if (stmt.type === 'ExportNamedDeclaration' && stmt.exportKind !== 'type') {
      if (stmt.specifiers.some((spec) => getExportName(spec.exported) === name)) return true
    }
    if (stmt.type !== 'ExportAllDeclaration' || stmt.exportKind === 'type') continue
    if (stmt.exported) {
      if (getExportName(stmt.exported) === name) return true
    } else if (name !== 'default') {
      const target = readSourceModule(file, stmt.source.value, options)
      const found = target && hasExport(target.file, target.content, name, options, visited)
      if (found) return true
      if (found === undefined) isUncertain = true
    }
  }
  return isUncertain ? undefined : false
}

/** Imports the schema types as an array, also when they are the exports of a module. */
function generateSchemaTypesImport(
  specifier: string,
  exportName: 'schemaTypes' | 'default',
): string {
  return `import { ${exportName} as schemaExport } from ${JSON.stringify(specifier)};
const schemaTypes = Array.isArray(schemaExport) ? schemaExport : Object.values(schemaExport);`
}

function throwOnErrors(diagnostics: OutlinerDiagnostic[]): void {
  const errors = diagnostics.filter((d) => d.severity === 'error')
  if (errors.length > 0) {
    throw formatDiagnosticsError(errors)
  }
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
  const outlinerOpts = createOutlinerDiskOptions(options.outlinerOptions, schemaRootDir)

  const results = options.stateOut?.results ?? new Map<string, OutlineModuleResult>()
  const collectedDiagnostics = options.stateOut?.diagnostics ?? []
  const recordedDiagnosticKeys = new Set<string>()
  const removedExportsByFile = new Map<string, RemovedExports>()

  function getOrOutline(cleanFilePath: string, sourceOverride?: string): OutlineModuleResult {
    const existing = results.get(cleanFilePath)
    if (existing) {
      return existing
    }
    const source = sourceOverride ?? fs.readFileSync(cleanFilePath, 'utf8')
    const res = outlineModule(cleanFilePath, source, outlinerOpts, removedExportsByFile)
    results.set(cleanFilePath, res)

    for (const diag of res.diagnostics) {
      const key = `${diag.code}:${diag.file}:${diag.line}:${diag.column}:${diag.bindingName ?? ''}`
      if (!recordedDiagnosticKeys.has(key)) {
        recordedDiagnosticKeys.add(key)
        collectedDiagnostics.push(diag)
      }
    }

    if (strict) {
      throwOnErrors(res.diagnostics)
    }

    return res
  }

  // A Studio build may leave a callback that cannot be outlined in place, but a validation-only
  // or worker projection built from the same module would silently drop the tainted type and
  // stop validating it.
  function assertNoLostValidation(res: OutlineModuleResult): void {
    throwOnErrors([...res.diagnostics, ...res.projectionDiagnostics])
  }

  // Without this, the bundler would only say that the entry has no such export
  function assertSchemaSurvives(): void {
    const res = getOrOutline(schemaEntryAbs)
    assertNoLostValidation(res)
    const name = getSchemaExportName()
    const reason = res.removedExports.get(name)
    if (reason) {
      throw new Error(
        `The schema cannot be built for a server or worker, because '${name}' ${reason}.`,
      )
    }
  }

  function buildManifest(): ValidationManifest {
    const entries: ValidationManifestEntry[] = []
    for (const res of results.values()) {
      if (res.sites.length === 0 && res.skippedSites.length === 0) continue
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
        skippedSites: res.skippedSites.map((s) => ({
          kind: s.kind,
          fieldPathHint: s.fieldPathHint,
          status: 'notEvaluated',
          reasons: s.diagnostics.filter((d) => d.severity === 'error').map((d) => d.message),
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

  function getSchemaExportName(): 'schemaTypes' | 'default' {
    const source = fs.readFileSync(schemaEntryAbs, 'utf8')
    const hasNamed = hasExport(schemaEntryAbs, source, 'schemaTypes', outlinerOpts)
    if (hasNamed) return 'schemaTypes'
    if (hasExport(schemaEntryAbs, source, 'default', outlinerOpts)) return 'default'
    // It may still come from a package that is exported as a whole
    if (hasNamed === undefined) return 'schemaTypes'
    throw new Error(
      `${schemaEntryAbs} must export the schema types as 'schemaTypes' or as its default export.`,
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
      // keep the schema's own modules within the ?sanity-validation-schema projection graph
      if (importer?.endsWith(VALIDATION_SCHEMA_SUFFIX)) {
        const ownerFile = stripQuery(importer)
        const resolved = await this.resolve(source, ownerFile, {skipSelf: true})
        if (resolved) {
          const cleanTarget = stripQuery(resolved.id)
          return !resolved.external && isUserSchemaFile(cleanTarget, schemaRootDir)
            ? `${cleanTarget}${VALIDATION_SCHEMA_SUFFIX}`
            : resolved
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
        assertSchemaSurvives()

        const code = `import { Schema } from '@sanity/schema';
import { builtinTypes } from '@sanity/schema/_internal';
import { validateDocument, validateDocuments } from '@sanity/validation';
${generateSchemaTypesImport(schemaEntryAbs, getSchemaExportName())}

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
        assertSchemaSurvives()
        const workerSchemaImport = `${schemaEntryAbs}${VALIDATION_SCHEMA_SUFFIX}`
        return {
          code: generateWorkerRunnerCode(
            generateSchemaTypesImport(workerSchemaImport, getSchemaExportName()),
          ),
          moduleType: 'js',
        }
      }

      if (options.mode === 'studio') {
        const cleanId = stripQuery(id)
        if (cleanId.endsWith('.css') && fs.existsSync(cleanId)) {
          const cssSource = fs.readFileSync(cleanId, 'utf8')
          this.emitFile({
            type: 'asset',
            name: path.basename(cleanId),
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
        assertNoLostValidation(res)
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
        assertNoLostValidation(res)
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
      // A replacement string would treat `$$` and `$1` in the manifest as patterns
      return {
        code: code.replaceAll(JSON.stringify(MANIFEST_TOKEN), () => JSON.stringify(manifestJson)),
      }
    },
  }
}
