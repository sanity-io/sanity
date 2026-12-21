import fs from 'node:fs'
import path from 'node:path'
import {performance} from 'node:perf_hooks'
import zlib from 'node:zlib'

import {parseSync} from 'oxc-parser'
import {type OutputAsset, type OutputChunk, rolldown} from 'rolldown'

import {isForbiddenUiSpecifier} from '../outliner/globals'
import {analyzeModuleScope, collectSubtreeReferences} from '../outliner/scope'
import {
  type OutlinerDiagnostic,
  type OutlineModuleOptions,
  type OutlineModuleResult,
} from '../outliner/types'
import {assertLoadsOutsideBrowser} from './loadCheck'
import {
  sanityValidationOutlinerPlugin,
  type ValidationManifest,
  VIRTUAL_VALIDATION_ENTRY,
  VIRTUAL_WORKER_ENTRY,
} from './plugin'
import {RESOLVE_OPTIONS} from './resolve'

export interface PurityAuditResult {
  passed: boolean
  leakedModules: string[]
  leakedCodePatterns: string[]
  leakedDomCalls: string[]
  unexpectedExternalImports: string[]
}

export interface ValidationOnlyBuildResult {
  code: string
  minifiedCode: string
  outputPath?: string
  minifiedOutputPath?: string
  buildTimeMs: number
  minifyBuildTimeMs: number
  rawBytes: number
  minifiedBytes: number
  gzippedBytes: number
  moduleCount: number
  modules: string[]
  externalImports: string[]
  purityAudit: PurityAuditResult
  manifest: ValidationManifest
  diagnostics: OutlinerDiagnostic[]
  outlinerResults: Map<string, OutlineModuleResult>
}

/** A rule or `hidden` callback that Studio runs but a server or worker build refuses. */
export interface NotEvaluatedEntry {
  file: string
  fieldPath: string
  reason: string
}

export interface StudioTargetBuildResult {
  buildTimeMs: number
  notEvaluated: NotEvaluatedEntry[]
  studioChunk: {
    fileName: string
    code: string
    rawBytes: number
    imports: string[]
    modules: string[]
  }
  workerChunk?: {
    fileName: string
    code: string
    rawBytes: number
    imports: string[]
    modules: string[]
    purityAudit: PurityAuditResult
  }
  sharedValidationChunks: Array<{
    fileName: string
    code: string
    rawBytes: number
    imports: string[]
    modules: string[]
    purityAudit: PurityAuditResult
  }>
  cssAssets: Array<{fileName: string; bytes: number}>
  diagnostics: OutlinerDiagnostic[]
  outlinerResults: Map<string, OutlineModuleResult>
}

export interface BuildTargetCommonOptions {
  schemaEntry: string
  schemaRootDir?: string
  packageAnchorDir?: string
  outDir?: string
  strict?: boolean
  outlinerOptions?: OutlineModuleOptions
}

export interface BuildStudioTargetOptions extends BuildTargetCommonOptions {
  emitWorker?: boolean
  externalPackages?: string[]
  forbiddenCodeIdentifiers?: string[]
}

export interface BuildValidationOnlyTargetOptions extends BuildTargetCommonOptions {
  forbiddenCodeIdentifiers?: string[]
}

const DEFAULT_FORBIDDEN_MODULE_RE =
  /(?:[/\\]node_modules[/\\].*[/\\](?:react|react-dom|react-is|react-rx|@sanity[/\\+]ui|@sanity[/\\+]icons|@sanity[/\\+]logos|styled-components|ui5|@portabletext[/\\+]react|@portabletext[/\\+]editor)[/\\]|[/\\]packages[/\\]sanity[/\\]|[/\\]components[/\\]|[/\\]styles[/\\]|\.(?:css|scss|sass|less|styl|svg|png|jpe?g|gif|webp)(?:\?.*)?$)/i

const DEFAULT_FORBIDDEN_CODE_PATTERNS = [
  'styled-components',
  'react/jsx-runtime',
  'jsx-runtime',
  '@sanity/ui',
  '@sanity/icons',
  '@portabletext/react',
  'ArticleTitleInput',
  'ArticleBadgePreview',
  'SeoScoreWidget',
  'DocumentTextIcon',
  'SparklesIcon',
  'article.css',
]

const UNGUARDED_DOM_CALL_PATTERNS: Array<{label: string; re: RegExp}> = [
  {
    label: 'window.<prop>',
    re: /\bwindow\.(?:location|localStorage|sessionStorage|document|navigator|history|screen|alert|confirm|prompt|__)/,
  },
  {
    label: 'document.<prop>',
    re: /\bdocument\.(?:cookie|querySelector|querySelectorAll|getElementById|createElement|body|head|location)/,
  },
  {label: 'localStorage', re: /\blocalStorage\b/},
  {label: 'sessionStorage', re: /\bsessionStorage\b/},
  {label: 'HTMLElement', re: /\bHTMLElement\b/},
]

const AST_FORBIDDEN_DOM_GLOBALS = [
  'window',
  'document',
  'localStorage',
  'sessionStorage',
  'navigator',
  'HTMLElement',
]

function stripJsCommentsWithOxc(code: string): {
  codeWithoutComments: string
  unshadowedDomGlobals: string[]
} {
  const parsed = parseSync('bundle-audit.mjs', code, {
    lang: 'js',
    sourceType: 'module',
  })

  // Strip JSDoc / inline comments so comment text (e.g. lodash JSDoc examples)
  // never causes false positives in string/regex scans.
  const sortedComments = [...parsed.comments].toSorted((a, b) => b.start - a.start)
  let codeWithoutComments = code
  for (const comment of sortedComments) {
    codeWithoutComments =
      codeWithoutComments.slice(0, comment.start) + ' ' + codeWithoutComments.slice(comment.end)
  }

  // Also check true AST unresolved (unshadowed) global references to DOM objects.
  const scopeAnalysis = analyzeModuleScope('bundle-audit.mjs', code)
  const refs = collectSubtreeReferences(
    scopeAnalysis.program,
    scopeAnalysis,
    scopeAnalysis.moduleScope,
  )
  const unresolvedSet = new Set(
    refs.references.filter((r) => r.resolvedBinding === null).map((r) => r.name),
  )
  const unshadowedDomGlobals = AST_FORBIDDEN_DOM_GLOBALS.filter((name) => unresolvedSet.has(name))

  return {codeWithoutComments, unshadowedDomGlobals}
}

export function auditBundlePurity(
  chunks: Array<{
    code: string
    imports: string[]
    modules: Record<string, unknown>
  }>,
  options: {
    allowedExternalImports?: string[]
    forbiddenCodeIdentifiers?: string[]
  } = {},
): PurityAuditResult {
  const allowedExternals = new Set(options.allowedExternalImports ?? [])
  const codePatterns = [
    ...DEFAULT_FORBIDDEN_CODE_PATTERNS,
    ...(options.forbiddenCodeIdentifiers ?? []),
  ]

  const leakedModules: string[] = []
  const leakedCodePatterns: string[] = []
  const leakedDomCalls: string[] = []
  const unexpectedExternalImports: string[] = []

  for (const chunk of chunks) {
    for (const imp of chunk.imports) {
      if (!allowedExternals.has(imp) && !unexpectedExternalImports.includes(imp)) {
        unexpectedExternalImports.push(imp)
      }
    }

    for (const modId of Object.keys(chunk.modules)) {
      if (DEFAULT_FORBIDDEN_MODULE_RE.test(modId) && !leakedModules.includes(modId)) {
        leakedModules.push(modId)
      }
    }

    const {codeWithoutComments, unshadowedDomGlobals} = stripJsCommentsWithOxc(chunk.code)

    for (const pat of codePatterns) {
      if (codeWithoutComments.includes(pat) && !leakedCodePatterns.includes(pat)) {
        leakedCodePatterns.push(pat)
      }
    }

    for (const domGlobal of unshadowedDomGlobals) {
      const label = `ast:${domGlobal}`
      if (!leakedDomCalls.includes(label)) {
        leakedDomCalls.push(label)
      }
    }

    for (const domCheck of UNGUARDED_DOM_CALL_PATTERNS) {
      if (domCheck.re.test(codeWithoutComments) && !leakedDomCalls.includes(domCheck.label)) {
        leakedDomCalls.push(domCheck.label)
      }
    }
  }

  return {
    passed:
      leakedModules.length === 0 &&
      leakedCodePatterns.length === 0 &&
      leakedDomCalls.length === 0 &&
      unexpectedExternalImports.length === 0,
    leakedModules,
    leakedCodePatterns,
    leakedDomCalls,
    unexpectedExternalImports,
  }
}

export async function buildValidationOnlyTarget(
  options: BuildValidationOnlyTargetOptions,
): Promise<ValidationOnlyBuildResult> {
  const anchorDir = path.resolve(options.packageAnchorDir ?? process.cwd())
  const entryId = path.join(anchorDir, VIRTUAL_VALIDATION_ENTRY)
  const stateOut: {
    results: Map<string, OutlineModuleResult>
    diagnostics: OutlinerDiagnostic[]
  } = {
    results: new Map(),
    diagnostics: [],
  }

  const runSingleBuild = async (minify: boolean) => {
    const start = performance.now()
    const pluginState: {
      results: Map<string, OutlineModuleResult>
      diagnostics: OutlinerDiagnostic[]
    } = minify ? {results: new Map(), diagnostics: []} : stateOut

    const bundle = await rolldown({
      input: entryId,
      platform: 'neutral',
      treeshake: true,
      resolve: RESOLVE_OPTIONS,
      plugins: [
        sanityValidationOutlinerPlugin({
          mode: 'validation-only',
          schemaEntry: options.schemaEntry,
          schemaRootDir: options.schemaRootDir,
          packageAnchorDir: anchorDir,
          strict: options.strict ?? true,
          outlinerOptions: options.outlinerOptions,
          stateOut: pluginState,
        }),
      ],
    })

    try {
      const {output} = await bundle.generate({
        format: 'esm',
        minify,
        codeSplitting: false,
      })
      const elapsed = performance.now() - start
      const chunk = output.find((item): item is OutputChunk => item.type === 'chunk')
      if (!chunk) {
        throw new Error('Rolldown validation-only build produced no ESM chunk')
      }
      return {chunk, elapsed}
    } finally {
      await bundle.close()
    }
  }

  const rawRes = await runSingleBuild(false)
  const minRes = await runSingleBuild(true)

  const rawBytes = Buffer.byteLength(rawRes.chunk.code, 'utf8')
  const minifiedBytes = Buffer.byteLength(minRes.chunk.code, 'utf8')
  const gzippedBytes = zlib.gzipSync(Buffer.from(minRes.chunk.code, 'utf8')).byteLength
  const modules = Object.keys(rawRes.chunk.modules)

  const purityAudit = auditBundlePurity([rawRes.chunk], {
    allowedExternalImports: [],
    forbiddenCodeIdentifiers: options.forbiddenCodeIdentifiers,
  })

  const manifestMatch = rawRes.chunk.code.match(/JSON\.parse\(("(?:[^"\\]|\\.)*")\)/)
  let manifest: ValidationManifest = {
    mode: 'validation-only',
    schemaEntry: options.schemaEntry,
    entries: [],
    diagnostics: stateOut.diagnostics,
  }
  if (manifestMatch) {
    try {
      const innerJson = JSON.parse(manifestMatch[1])
      manifest = JSON.parse(innerJson)
    } catch {
      // fallback to constructed manifest
    }
  }

  let outputPath: string | undefined
  let minifiedOutputPath: string | undefined
  if (options.outDir) {
    fs.mkdirSync(options.outDir, {recursive: true})
    outputPath = path.join(options.outDir, 'validation-only.mjs')
    minifiedOutputPath = path.join(options.outDir, 'validation-only.min.mjs')
    fs.writeFileSync(outputPath, rawRes.chunk.code, 'utf8')
    fs.writeFileSync(minifiedOutputPath, minRes.chunk.code, 'utf8')
  }
  await assertLoadsOutsideBrowser(
    'server bundle',
    'validation-only.mjs',
    [{fileName: 'validation-only.mjs', code: rawRes.chunk.code}],
    options.outDir,
  )

  return {
    code: rawRes.chunk.code,
    minifiedCode: minRes.chunk.code,
    outputPath,
    minifiedOutputPath,
    buildTimeMs: rawRes.elapsed,
    minifyBuildTimeMs: minRes.elapsed,
    rawBytes,
    minifiedBytes,
    gzippedBytes,
    moduleCount: modules.length,
    modules,
    externalImports: [...rawRes.chunk.imports],
    purityAudit,
    manifest,
    diagnostics: stateOut.diagnostics,
    outlinerResults: stateOut.results,
  }
}

const DEFAULT_STUDIO_EXTERNALS = [
  'react',
  'react-dom',
  'react/jsx-runtime',
  'react/jsx-dev-runtime',
  '@sanity/ui',
  '@sanity/icons',
  '@portabletext/react',
  'sanity',
  'styled-components',
  'node:worker_threads',
]

const REFUSAL_CODES = new Set(['CONTEXT_CURRENT_USER_ACCESS', 'IMPURE_HIDDEN_CALLBACK'])

function collectNotEvaluated(results: Iterable<OutlineModuleResult>): NotEvaluatedEntry[] {
  return [...results].flatMap((result) => [
    ...result.skippedSites.flatMap((site) =>
      site.diagnostics
        .filter((d) => d.severity === 'error')
        .map((d) => ({file: result.filePath, fieldPath: site.fieldPathHint, reason: d.message})),
    ),
    ...result.projectionDiagnostics
      .filter((d) => REFUSAL_CODES.has(d.code))
      .map((d) => ({file: result.filePath, fieldPath: d.bindingName ?? '', reason: d.message})),
  ])
}

export async function buildStudioTarget(
  options: BuildStudioTargetOptions,
): Promise<StudioTargetBuildResult> {
  const anchorDir = path.resolve(options.packageAnchorDir ?? process.cwd())
  const schemaEntryAbs = path.resolve(options.schemaEntry)
  const workerEntryAbs = path.join(anchorDir, VIRTUAL_WORKER_ENTRY)
  const emitWorker = options.emitWorker ?? true
  const externalList = options.externalPackages ?? DEFAULT_STUDIO_EXTERNALS

  const stateOut: {
    results: Map<string, OutlineModuleResult>
    diagnostics: OutlinerDiagnostic[]
  } = {
    results: new Map(),
    diagnostics: [],
  }

  const input: Record<string, string> = {
    studio: schemaEntryAbs,
  }
  if (emitWorker) {
    input.worker = workerEntryAbs
  }

  const start = performance.now()
  const bundle = await rolldown({
    input,
    platform: 'neutral',
    transform: {
      // Object form overrides `compilerOptions.jsx: "preserve"` in user tsconfigs (string `'react-jsx'` does not in Rolldown 1.5).
      jsx: {runtime: 'automatic'},
    },
    onLog(level, log, defaultHandler) {
      if (log.code === 'CONFIGURATION_FIELD_CONFLICT') return
      defaultHandler(level, log)
    },
    // An unused import of a UI package would otherwise stay behind in the worker's chunk as a bare
    // import. Bundled modules keep the default behaviour.
    treeshake: {
      moduleSideEffects: (id, isExternal) =>
        isExternal && isForbiddenUiSpecifier(id) ? false : undefined,
    },
    external: (id) => externalList.some((ext) => id === ext || id.startsWith(`${ext}/`)),
    resolve: RESOLVE_OPTIONS,
    plugins: [
      sanityValidationOutlinerPlugin({
        mode: 'studio',
        schemaEntry: schemaEntryAbs,
        schemaRootDir: options.schemaRootDir,
        packageAnchorDir: anchorDir,
        strict: options.strict ?? false,
        outlinerOptions: options.outlinerOptions,
        stateOut,
      }),
    ],
  })

  try {
    const outDir = options.outDir
    const outputConfig = {
      format: 'esm' as const,
      entryFileNames: '[name].mjs',
      chunkFileNames: '[name]-[hash].mjs',
      strictExecutionOrder: true,
      codeSplitting: {
        minSize: 0,
        groups: [
          {
            name: 'sanity-validation-chunks',
            test: /\?sanity-validation-chunk$/,
          },
        ],
      },
    }

    const {output} = outDir
      ? await bundle.write({...outputConfig, dir: outDir})
      : await bundle.generate(outputConfig)

    const elapsed = performance.now() - start
    const chunks = output.filter((item): item is OutputChunk => item.type === 'chunk')
    const cssAssets = output
      .filter(
        (item): item is OutputAsset => item.type === 'asset' && item.fileName.endsWith('.css'),
      )
      .map((item) => ({
        fileName: item.fileName,
        bytes:
          typeof item.source === 'string'
            ? Buffer.byteLength(item.source, 'utf8')
            : item.source.byteLength,
      }))

    const studioRaw = chunks.find((c) => c.name === 'studio' && c.isEntry)
    if (!studioRaw) {
      throw new Error('Studio build did not emit studio entry chunk')
    }

    const workerRaw = chunks.find((c) => c.name === 'worker' && c.isEntry)
    if (workerRaw) {
      await assertLoadsOutsideBrowser('worker bundle', workerRaw.fileName, chunks, outDir)
    }
    const validationChunks = chunks.filter((c) => c.fileName.includes('sanity-validation-chunks'))

    const chunkMap = new Map(chunks.map((c) => [c.fileName, c]))

    const collectTransitiveChunks = (entry: OutputChunk): OutputChunk[] => {
      const visited = new Set<string>()
      const queue = [entry]
      const list: OutputChunk[] = []
      while (queue.length > 0) {
        const curr = queue.shift()!
        if (visited.has(curr.fileName)) continue
        visited.add(curr.fileName)
        list.push(curr)
        for (const imp of curr.imports) {
          const base = imp.replace(/^\.\//, '')
          const next = chunkMap.get(base) ?? chunkMap.get(imp)
          if (next && !visited.has(next.fileName)) {
            queue.push(next)
          }
        }
      }
      return list
    }

    const internalChunkImports = new Set<string>()
    for (const c of chunks) {
      internalChunkImports.add(c.fileName)
      internalChunkImports.add(`./${c.fileName}`)
    }

    return {
      buildTimeMs: elapsed,
      notEvaluated: collectNotEvaluated(stateOut.results.values()),
      studioChunk: {
        fileName: studioRaw.fileName,
        code: studioRaw.code,
        rawBytes: Buffer.byteLength(studioRaw.code, 'utf8'),
        imports: [...studioRaw.imports],
        modules: Object.keys(studioRaw.modules),
      },
      workerChunk: workerRaw
        ? {
            fileName: workerRaw.fileName,
            code: workerRaw.code,
            rawBytes: Buffer.byteLength(workerRaw.code, 'utf8'),
            imports: [...workerRaw.imports],
            modules: Object.keys(workerRaw.modules),
            purityAudit: auditBundlePurity(collectTransitiveChunks(workerRaw), {
              allowedExternalImports: ['node:worker_threads', ...internalChunkImports],
              forbiddenCodeIdentifiers: options.forbiddenCodeIdentifiers,
            }),
          }
        : undefined,
      sharedValidationChunks: validationChunks.map((vc) => ({
        fileName: vc.fileName,
        code: vc.code,
        rawBytes: Buffer.byteLength(vc.code, 'utf8'),
        imports: [...vc.imports],
        modules: Object.keys(vc.modules),
        purityAudit: auditBundlePurity(collectTransitiveChunks(vc), {
          allowedExternalImports: [...internalChunkImports],
          forbiddenCodeIdentifiers: options.forbiddenCodeIdentifiers,
        }),
      })),
      cssAssets,
      diagnostics: stateOut.diagnostics,
      outlinerResults: stateOut.results,
    }
  } finally {
    await bundle.close()
  }
}
