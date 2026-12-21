import * as fs from 'node:fs/promises'
import {createRequire} from 'node:module'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {gzipSync} from 'node:zlib'

import {
  buildVirtualValidationEntrySource,
  type DiscoveredValidationEntry,
  discoverValidationEntrypoints,
} from './discovery'
import {classifyBannedImport} from './enforce/policy.mjs'
import {analyzeValidationModule, type BoundaryViolation} from './enforce/staticCheck'

const VIRTUAL_ENTRY_ID = 'virtual:sanity-validation-bundle'
const RESOLVED_VIRTUAL_ENTRY_ID = `\0${VIRTUAL_ENTRY_ID}`

const PACKAGE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const RUNTIME_ENTRY_PATH = path.join(PACKAGE_ROOT, 'src', 'runtime.ts')
const HYDRATE_ENTRY_PATH = path.join(PACKAGE_ROOT, 'src', 'hydrate.ts')
const RUNNER_ENTRY_PATH = path.join(PACKAGE_ROOT, 'src', 'runner.ts')

const HEADLESS_ALLOWED_WORKSPACES = new Set([
  '@repo/validation-extract',
  '@sanity/types',
  '@sanity/validation',
  '@sanity/schema',
  '@sanity/util',
  '@sanity/id-utils',
  '@sanity/client',
])

export type ValidationBundleMode = 'self-contained' | 'rules-only'

export interface BuildValidationBundleOptions {
  /** Root directory scanned for `*.validation.{ts,mts,js,mjs}` files */
  rootDir: string
  /** Optional explicit entry files instead of recursive scan */
  entries?: readonly string[]
  /** Extra directories or relative prefixes to exclude from discovery */
  exclude?: readonly string[]
  /**
   * - `'self-contained'` (default): bundles `@sanity/validation`, `@sanity/schema`, `rxjs`, `i18next`, etc.
   *   into one standalone ESM file runnable in a Web Worker or Node worker without `node_modules`.
   * - `'rules-only'`: bundles ONLY the `*.validation.*` modules and `runtime`, leaving `@sanity/*`
   *   packages and `@repo/validation-extract/{hydrate,runner}` external.
   */
  mode?: ValidationBundleMode
  /** Additional external specifiers passed through to Rolldown */
  external?: readonly string[]
  /** Target platform passed to Rolldown (`'neutral'` by default so output runs in Browser Worker & Node) */
  platform?: 'neutral' | 'browser' | 'node'
  /** Optional directory where `validation.bundle.mjs` (unminified) and `validation.bundle.min.mjs` are written */
  outDir?: string
  /** Extra forbidden substrings/regexes checked by {@link auditValidationBundle} */
  forbiddenChunkPatterns?: readonly (string | RegExp)[]
}

export interface ValidationBundlePurityReport {
  clean: boolean
  moduleIds: string[]
  userModuleIds: string[]
  externalSpecifiers: string[]
  bannedModuleIds: string[]
  bannedExternalSpecifiers: string[]
  cssOrAssetModules: string[]
  forbiddenPatternMatches: string[]
}

export interface ValidationBundleSizes {
  rawBytes: number
  minifiedBytes: number
  gzipBytes: number
  moduleCount: number
  userModuleCount: number
  chunkCount: number
}

export interface BuildValidationBundleResult {
  mode: ValidationBundleMode
  entries: DiscoveredValidationEntry[]
  /** Unminified ESM code */
  code: string
  /** Minified ESM code */
  minifiedCode: string
  /** Written file path when `outDir` is specified */
  outFile?: string
  minifiedOutFile?: string
  purity: ValidationBundlePurityReport
  sizes: ValidationBundleSizes
}

export class ValidationBoundaryError extends Error {
  override readonly name = 'ValidationBoundaryError'
  readonly violations: BoundaryViolation[]

  constructor(violations: BoundaryViolation[]) {
    const summary = violations
      .map((v) => {
        const chain = v.importerChain?.length ? ` (chain: ${v.importerChain.join(' -> ')})` : ''
        return `  - [${v.kind}] ${v.file}:${v.line}:${v.column}: ${v.message}${chain}`
      })
      .join('\n')
    super(`Strict validation boundary violation(s):\n${summary}`)
    this.violations = violations
  }
}

interface RolldownOutputChunk {
  type: 'chunk'
  fileName: string
  code: string
  isEntry: boolean
  imports: string[]
  exports: string[]
  moduleIds: string[]
}

interface RolldownModule {
  rolldown(options: Record<string, unknown>): Promise<{
    generate(outputOptions: Record<string, unknown>): Promise<{
      output: Array<RolldownOutputChunk | {type: 'asset'; fileName: string}>
    }>
    close(): Promise<void>
  }>
}

function loadRolldown(): Promise<RolldownModule> {
  const pkgRequire = createRequire(import.meta.url)
  const vitePath = pkgRequire.resolve('vite')
  const viteRequire = createRequire(vitePath)
  const rolldownPath = viteRequire.resolve('rolldown')
  return import(rolldownPath) as Promise<RolldownModule>
}

function isNodeModulesOrBuiltins(id: string): boolean {
  return (
    id.startsWith('\0') ||
    id.startsWith('node:') ||
    id.includes('/node_modules/') ||
    id.includes('\\node_modules\\')
  )
}

const TRUSTED_MONOREPO_PACKAGE_DIRS = [...HEADLESS_ALLOWED_WORKSPACES]
  .filter((name) => name.startsWith('@sanity/'))
  .map((name) => `/packages/${name}/`)

function isMonorepoCorePackage(id: string): boolean {
  const normalized = id.split(path.sep).join('/')
  return (
    TRUSTED_MONOREPO_PACKAGE_DIRS.some((dir) => normalized.includes(dir)) ||
    normalized.startsWith(`${PACKAGE_ROOT.split(path.sep).join('/')}/src/`)
  )
}

function matchesWorkspacePackage(specifier: string, set: ReadonlySet<string>): boolean {
  for (const pkg of set) {
    if (specifier === pkg || specifier.startsWith(`${pkg}/`)) return true
  }
  return false
}

const DEFAULT_FORBIDDEN_CHUNK_PATTERNS: readonly RegExp[] = [
  /react\.createElement/,
  /styled-components/,
  /@sanity\/ui/,
  /ReactCurrentDispatcher/,
  /__REACT_DEVTOOLS_GLOBAL_HOOK__/,
]

const BANNED_BUNDLED_MODULE_PATTERNS: readonly RegExp[] = [
  /[/\\]node_modules[/\\]react[/\\]/,
  /[/\\]node_modules[/\\]react-dom[/\\]/,
  /[/\\]node_modules[/\\]react-is[/\\]/,
  /[/\\]node_modules[/\\]react-rx[/\\]/,
  /[/\\]node_modules[/\\]@sanity[/\\]ui[/\\]/,
  /[/\\]node_modules[/\\]@sanity[/\\]icons[/\\]/,
  /[/\\]node_modules[/\\]styled-components[/\\]/,
  /[/\\]node_modules[/\\]@emotion[/\\]/,
  /[/\\]packages[/\\]sanity[/\\]/,
]

function auditBuiltChunk(
  chunk: RolldownOutputChunk,
  rootDir: string,
  extraForbiddenPatterns: readonly (string | RegExp)[] = [],
): ValidationBundlePurityReport {
  const normalizedRoot = path.resolve(rootDir).split(path.sep).join('/')
  const moduleIds = chunk.moduleIds.map((id) => id.split(path.sep).join('/'))
  const userModuleIds = moduleIds.filter(
    (id) => !isNodeModulesOrBuiltins(id) && id.startsWith(normalizedRoot),
  )

  const bannedModuleIds: string[] = []
  const cssOrAssetModules: string[] = []

  for (const id of moduleIds) {
    if (BANNED_BUNDLED_MODULE_PATTERNS.some((re) => re.test(id))) {
      bannedModuleIds.push(id)
    }
    const clean = id.split('?')[0] ?? id
    const cleanClassification = classifyBannedImport(clean)
    if (
      clean.endsWith('.tsx') ||
      clean.endsWith('.jsx') ||
      (cleanClassification.banned && cleanClassification.kind === 'asset-import')
    ) {
      cssOrAssetModules.push(id)
    }
  }

  const bannedExternalSpecifiers = chunk.imports.filter((spec) => classifyBannedImport(spec).banned)

  const forbiddenPatternMatches: string[] = []
  for (const pattern of [...DEFAULT_FORBIDDEN_CHUNK_PATTERNS, ...extraForbiddenPatterns]) {
    if (typeof pattern === 'string') {
      if (chunk.code.includes(pattern)) {
        forbiddenPatternMatches.push(pattern)
      }
    } else if (pattern.test(chunk.code)) {
      forbiddenPatternMatches.push(pattern.toString())
    }
  }

  const clean =
    bannedModuleIds.length === 0 &&
    bannedExternalSpecifiers.length === 0 &&
    cssOrAssetModules.length === 0 &&
    forbiddenPatternMatches.length === 0

  return {
    clean,
    moduleIds,
    userModuleIds,
    externalSpecifiers: [...chunk.imports],
    bannedModuleIds,
    bannedExternalSpecifiers,
    cssOrAssetModules,
    forbiddenPatternMatches,
  }
}

/**
 * Discovers `*.validation.*` entrypoints, enforces Mode 1 UI-free / `currentUser`-free /
 * DOM-free boundaries across the full user module graph, bundles with Rolldown, and
 * verifies bundle purity and byte sizes.
 */
export async function buildValidationBundle(
  options: BuildValidationBundleOptions,
): Promise<BuildValidationBundleResult> {
  const mode: ValidationBundleMode = options.mode ?? 'self-contained'
  const platform = options.platform ?? 'neutral'
  const rootDir = path.resolve(options.rootDir)

  const entries = await discoverValidationEntrypoints({
    rootDir,
    entries: options.entries,
    exclude: options.exclude,
  })

  if (entries.length === 0) {
    throw new Error(`No *.validation.{ts,mts,js,mjs} entrypoints found under "${rootDir}"`)
  }

  // First pass: run static AST enforcement directly on every discovered entry file so
  // even unreferenced code inside entrypoints is caught deterministically.
  const collectedViolations: BoundaryViolation[] = []
  for (const entry of entries) {
    const source = await fs.readFile(entry.absolutePath, 'utf8')
    collectedViolations.push(...analyzeValidationModule(entry.absolutePath, source))
  }

  const importerParentMap = new Map<string, string>()

  function buildImporterChain(targetFile: string): string[] {
    const chain: string[] = [targetFile]
    let current = targetFile
    const visited = new Set<string>([current])
    while (importerParentMap.has(current)) {
      const parent = importerParentMap.get(current)!
      if (visited.has(parent) || parent === RESOLVED_VIRTUAL_ENTRY_ID) break
      visited.add(parent)
      chain.unshift(parent)
      current = parent
    }
    return chain
  }

  const virtualEntrySource = buildVirtualValidationEntrySource(entries, {
    runtimeImport: RUNTIME_ENTRY_PATH,
    hydrateImport: mode === 'rules-only' ? '@repo/validation-extract/hydrate' : HYDRATE_ENTRY_PATH,
    runnerImport: mode === 'rules-only' ? '@repo/validation-extract/runner' : RUNNER_ENTRY_PATH,
  })

  const boundaryPlugin = {
    name: 'sanity-strict-validation-boundary',
    async resolveId(
      this: {
        resolve(
          source: string,
          importer?: string,
          options?: {skipSelf?: boolean},
        ): Promise<{id: string; external?: boolean} | null>
      },
      source: string,
      importer: string | undefined,
    ) {
      if (source === VIRTUAL_ENTRY_ID) {
        return RESOLVED_VIRTUAL_ENTRY_ID
      }

      if (
        mode === 'rules-only' &&
        (source === '@repo/validation-extract/hydrate' ||
          source === '@repo/validation-extract/runner')
      ) {
        return {id: source, external: true}
      }

      if (importer && !isNodeModulesOrBuiltins(importer) && !isMonorepoCorePackage(importer)) {
        const classification = classifyBannedImport(source)
        if (classification.banned) {
          const chain = buildImporterChain(importer)
          collectedViolations.push({
            file: importer,
            kind:
              classification.kind === 'asset-import'
                ? 'asset-import'
                : classification.kind === 'studio-package'
                  ? 'studio-import'
                  : classification.kind === 'jsx-module'
                    ? 'jsx-syntax'
                    : 'ui-import',
            message: classification.reason,
            specifier: source,
            line: 1,
            column: 1,
            importerChain: [...chain, source],
          })
          return {id: `\0banned:${source}`, external: true}
        }
      }

      // Allow fixtures outside the monorepo (e.g. temp dirs) to resolve pure workspace packages
      // via Rolldown's ESM resolver anchored at this package, never via CJS `require.resolve`.
      if (importer && matchesWorkspacePackage(source, HEADLESS_ALLOWED_WORKSPACES)) {
        const normalResolved = await this.resolve(source, importer, {skipSelf: true})
        if (normalResolved) return normalResolved
        return await this.resolve(source, RUNTIME_ENTRY_PATH, {skipSelf: true})
      }

      return null
    },
    load(id: string) {
      if (id === RESOLVED_VIRTUAL_ENTRY_ID) {
        return virtualEntrySource
      }
      return null
    },
    transform(code: string, id: string) {
      if (id.startsWith('\0') || isNodeModulesOrBuiltins(id) || isMonorepoCorePackage(id)) {
        return null
      }
      // Avoid duplicate violation entries for discovered root entrypoints already scanned above
      const isDirectEntry = entries.some((e) => e.absolutePath === id)
      if (!isDirectEntry) {
        const helperViolations = analyzeValidationModule(id, code)
        for (const v of helperViolations) {
          collectedViolations.push({
            ...v,
            importerChain: buildImporterChain(id),
          })
        }
      }

      // Check resolved relative imports to JSX/TSX modules too
      return null
    },
    moduleParsed(info: {id: string; importedIds?: string[]}) {
      if (!info.id || isNodeModulesOrBuiltins(info.id) || isMonorepoCorePackage(info.id)) {
        return
      }
      for (const importedId of info.importedIds ?? []) {
        if (!importerParentMap.has(importedId)) {
          importerParentMap.set(importedId, info.id)
        }
        const lower = importedId.split('?')[0]?.toLowerCase() ?? ''
        if (lower.endsWith('.tsx') || lower.endsWith('.jsx')) {
          collectedViolations.push({
            file: info.id,
            kind: 'jsx-syntax',
            message: `Resolved TSX/JSX module "${importedId}" is forbidden inside strict validation bundles.`,
            specifier: importedId,
            line: 1,
            column: 1,
            importerChain: [...buildImporterChain(info.id), importedId],
          })
        }
      }
    },
  }

  const rulesOnlyExternals =
    mode === 'rules-only'
      ? [
          /^@sanity\//,
          /^@repo\/validation-extract\/(hydrate|runner)$/,
          'rxjs',
          /^rxjs\//,
          'i18next',
          'dequal',
          /^dequal\//,
          /^lodash-es\//,
        ]
      : []

  const external = [...rulesOnlyExternals, ...(options.external ?? [])]
  const rolldown = await loadRolldown()

  async function runBuild(minify: boolean) {
    const bundle = await rolldown.rolldown({
      input: VIRTUAL_ENTRY_ID,
      platform,
      resolve: {
        conditionNames:
          platform === 'browser'
            ? ['browser', 'import', 'module', 'default']
            : platform === 'node'
              ? ['node', 'import', 'module', 'default']
              : ['import', 'module', 'default'],
        mainFields: ['module', 'main'],
      },
      external,
      treeshake: true,
      plugins: [boundaryPlugin],
      logLevel: 'silent',
    })
    try {
      const {output} = await bundle.generate({
        format: 'esm',
        codeSplitting: false,
        minify,
        sourcemap: false,
      })
      return output.filter((item): item is RolldownOutputChunk => item.type === 'chunk')
    } finally {
      await bundle.close()
    }
  }

  const rawChunks = await runBuild(false)

  if (collectedViolations.length > 0) {
    // Deduplicate identical violations reported across static + transform hooks
    const seen = new Set<string>()
    const deduped = collectedViolations.filter((v) => {
      const key = `${v.file}:${v.line}:${v.column}:${v.kind}:${v.message}`
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
    throw new ValidationBoundaryError(deduped)
  }

  if (rawChunks.length !== 1 || !rawChunks[0]) {
    throw new Error(
      `Expected exactly 1 single-file ESM validation chunk, got ${rawChunks.length} chunks`,
    )
  }

  const minChunks = await runBuild(true)
  if (minChunks.length !== 1 || !minChunks[0]) {
    throw new Error(`Expected 1 minified ESM validation chunk, got ${minChunks.length} chunks`)
  }

  const rawCode = rawChunks[0].code
  const minifiedCode = minChunks[0].code

  const purity = auditBuiltChunk(minChunks[0], rootDir, options.forbiddenChunkPatterns)

  const sizes: ValidationBundleSizes = {
    rawBytes: Buffer.byteLength(rawCode, 'utf8'),
    minifiedBytes: Buffer.byteLength(minifiedCode, 'utf8'),
    gzipBytes: gzipSync(minifiedCode, {level: 9}).byteLength,
    moduleCount: purity.moduleIds.length,
    userModuleCount: purity.userModuleIds.length,
    chunkCount: minChunks.length,
  }

  let outFile: string | undefined
  let minifiedOutFile: string | undefined

  if (options.outDir) {
    const outDir = path.resolve(options.outDir)
    await fs.mkdir(outDir, {recursive: true})
    outFile = path.join(outDir, 'validation.bundle.mjs')
    minifiedOutFile = path.join(outDir, 'validation.bundle.min.mjs')
    await Promise.all([
      fs.writeFile(outFile, rawCode, 'utf8'),
      fs.writeFile(minifiedOutFile, minifiedCode, 'utf8'),
    ])
  }

  return {
    mode,
    entries,
    code: rawCode,
    minifiedCode,
    outFile,
    minifiedOutFile,
    purity,
    sizes,
  }
}
