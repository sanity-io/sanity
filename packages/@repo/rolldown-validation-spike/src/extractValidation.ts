import {createRequire} from 'node:module'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {gzipSync} from 'node:zlib'

import {type Plugin, rolldown, type TreeshakingOptions} from 'rolldown'

import {auditRetainedModuleCode, pruneColocatedSchemaAst} from './astPrune'
import {
  CSS_MODULE_STUB_CODE,
  EMPTY_CSS_STUB_CODE,
  HEADLESS_MEDIA_LIBRARY_SHIM_CODE,
  HEADLESS_PLUGIN_NOOP_SHIM_CODE,
  HEADLESS_SANITY_SHIM_CODE,
  PROXY_UI_STUB_CODE,
} from './shims'
import {
  type BundleMode,
  type ExtractionDiagnostic,
  type ExtractionResult,
  type ExtractionTarget,
  type ExtractionTechnique,
} from './types'

const THIS_DIR = path.dirname(fileURLToPath(import.meta.url))
const PACKAGE_ROOT = path.resolve(THIS_DIR, '..')
const PACKAGE_JSON_ANCHOR = path.join(PACKAGE_ROOT, 'package.json')
const RUNTIME_MODULE_PATH = path.join(THIS_DIR, 'runtime.ts')

const VIRTUAL_ENTRY_ID = '\0validation-entry.ts'
const VIRTUAL_SANITY_ID = '\0headless-sanity.mjs'
const VIRTUAL_MEDIA_LIBRARY_ID = '\0headless-sanity-media-library.mjs'
const VIRTUAL_UI_PLUGIN_PREFIX = '\0headless-ui-plugin:'
const VIRTUAL_PROXY_STUB_PREFIX = '\0proxy-ui-stub:'
const VIRTUAL_CSS_MODULE_PREFIX = '\0css-module-stub:'
const VIRTUAL_EMPTY_CSS_PREFIX = '\0empty-css-stub:'

const UI_PLUGIN_SPECIFIERS = new Set([
  'sanity/structure',
  'sanity/desk',
  'sanity/presentation',
  'sanity/router',
  '@sanity/vision',
])

const STUBBED_UI_PACKAGES = [
  'react',
  'react-dom',
  'react-is',
  'react-rx',
  'styled-components',
  '@sanity/ui',
  'ui5',
  '@sanity/icons',
  '@portabletext/editor',
  '@portabletext/react',
  'sanity/_dangerously_use_private_internals_that_do_not_follow_semver',
]

const FORBIDDEN_MODULE_PATTERNS: Array<{label: string; pattern: RegExp}> = [
  {
    label: 'react',
    pattern: /(?:^|[\\/])react(?:[\\/]|$)|(?:^|[\\/])react-dom(?:[\\/]|$)|react\/jsx/,
  },
  {label: '@sanity/ui', pattern: /@sanity[\\/]ui/},
  {label: 'ui5', pattern: /(?:^|[\\/])ui5(?:[\\/]|$)|@sanity\+ui@5/},
  {label: '@sanity/icons', pattern: /@sanity[\\/]icons/},
  {label: 'styled-components', pattern: /styled-components/},
  {label: '@portabletext/editor', pattern: /@portabletext[\\/]editor/},
  {label: 'css/asset', pattern: /\.(css|scss|sass|less|styl)(?:\?|$)/},
]

const FORBIDDEN_SANITY_EXPORTS = new Set([
  'set',
  'unset',
  'setIfMissing',
  'useClient',
  'useFormValue',
  'usePerspective',
  'BlockEditor',
])

const FORBIDDEN_UI_PLUGIN_EXPORTS = new Set([
  'usePaneRouter',
  'IntentLink',
  'useIntentLink',
  'usePresentationNavigate',
  'usePresentationParams',
  'useActiveWorkspace',
  'useDocumentPane',
  'FormInput',
  'MemberField',
  'ObjectInputMembers',
  'defineIncomingReferenceDecoration',
  'isIncomingReferenceCreation',
])

const PURE_FUNCTIONS = [
  'defineType',
  'defineField',
  'defineArrayMember',
  'defineVideoField',
  'defineSingleton',
  'defineConfig',
  'definePlugin',
  'typed',
  'defineContainer',
  'defineBehavior',
  'structureTool',
  'deskTool',
  'visionTool',
  'presentationTool',
  'mediaLibrary',
  'styled',
  'memo',
  'forwardRef',
  'lazy',
  'createContext',
]

const SCHEMA_ONLY_EXTERNALS: Array<string | RegExp> = [
  /^@sanity\/(?:validation|schema|types|util|client)(?:\/.*)?$/,
  '@portabletext/traversal',
  /^rxjs(?:\/.*)?$/,
  /^lodash-es(?:\/.*)?$/,
  /^i18next(?:\/.*)?$/,
  'dequal',
  /^node:/,
]

const requireFromSpike = createRequire(PACKAGE_JSON_ANCHOR)

function matchesAnyUiPackage(source: string): boolean {
  return STUBBED_UI_PACKAGES.some((pkg) => source === pkg || source.startsWith(`${pkg}/`))
}

function isCssOrAsset(source: string): boolean {
  const clean = source.split('?', 1)[0] ?? source
  return /\.(css|scss|sass|less|styl|svg|png|jpe?g|webp|woff2?|ttf|eot)$/i.test(clean)
}

function isCssModule(source: string): boolean {
  const clean = source.split('?', 1)[0] ?? source
  return /\.module\.(css|scss|sass|less|styl)$/i.test(clean)
}

function isCoreSanityRuntimeFile(id: string): boolean {
  if (id.startsWith('\0')) return true
  const normalized = id.replaceAll('\\', '/')
  if (
    normalized.includes('/packages/@sanity/validation/') ||
    normalized.includes('/packages/@sanity/schema/') ||
    normalized.includes('/packages/@sanity/types/') ||
    normalized.includes('/packages/@sanity/util/') ||
    normalized === RUNTIME_MODULE_PATH.replaceAll('\\', '/')
  ) {
    return true
  }
  if (normalized.includes('/node_modules/')) {
    // Allow AST pruning of third-party/community Sanity plugins (unless opaque CJS),
    // skip generic utility libraries (lodash-es, rxjs, turf, @portabletext/traversal, etc.).
    const isPluginPackage =
      normalized.includes('sanity-plugin-') ||
      normalized.includes('@sanity/code-input') ||
      normalized.includes('@sanity/color-input')
    return !isPluginPackage
  }
  return false
}

function isUserOrPluginModule(id: string): boolean {
  if (id.startsWith('\0')) return false
  return !isCoreSanityRuntimeFile(id)
}

function buildVirtualEntryCode(target: ExtractionTarget, bundleMode: BundleMode): string {
  const lines: string[] = []

  let rawExpr: string
  let workspaceArg = 'undefined'

  if (target.kind === 'types') {
    const exprs: string[] = []
    let usesNamespaceHelper = false
    target.entryFiles.forEach((entry, idx) => {
      const varName = `__schema_${idx}`
      const abs = path.resolve(entry.path)
      if (!entry.exportName || entry.exportName === 'default') {
        lines.push(`import ${varName} from ${JSON.stringify(abs)}`)
        exprs.push(varName)
      } else if (entry.exportName === '*') {
        lines.push(`import * as ${varName} from ${JSON.stringify(abs)}`)
        exprs.push(`__collectNamespaceExports(${varName})`)
        usesNamespaceHelper = true
      } else {
        lines.push(`import { ${entry.exportName} as ${varName} } from ${JSON.stringify(abs)}`)
        exprs.push(varName)
      }
    })

    if (usesNamespaceHelper) {
      // Deduplicate by identity so a named export re-exported as `default` is kept once, and
      // spread array exports so `export const types = [...]` contributes its members.
      lines.push(
        'function __collectNamespaceExports(ns) {',
        '  const seen = new Set()',
        '  for (const value of Object.values(ns)) {',
        '    for (const item of Array.isArray(value) ? value : [value]) {',
        "      if (item && typeof item === 'object') seen.add(item)",
        '    }',
        '  }',
        '  return [...seen]',
        '}',
      )
    }

    rawExpr = exprs.length === 1 ? exprs[0]! : `[${exprs.join(', ')}].flat()`
  } else {
    const abs = path.resolve(target.configFile)
    lines.push(`import __rawConfig from ${JSON.stringify(abs)}`)
    rawExpr = '__rawConfig'
    workspaceArg = target.workspace ? JSON.stringify(target.workspace) : 'undefined'
  }

  if (bundleMode === 'standalone') {
    lines.push(
      `import { compileValidationSchema, resolveSchemaTypesFromInput, validateExtractedDocument } from ${JSON.stringify(RUNTIME_MODULE_PATH)}`,
    )
    lines.push(`const __rawInput = ${rawExpr}`)
    lines.push(
      `export const schemaTypes = resolveSchemaTypesFromInput(__rawInput, ${workspaceArg})`,
    )
    lines.push(
      `export function compileSchema(options) { return compileValidationSchema(__rawInput, { workspace: ${workspaceArg}, ...options }) }`,
    )
    lines.push(`export { validateExtractedDocument as validateDocument }`)
  } else {
    lines.push(`import { resolveSchemaTypesFromInput } from ${JSON.stringify(RUNTIME_MODULE_PATH)}`)
    lines.push(
      `export const schemaTypes = resolveSchemaTypesFromInput(${rawExpr}, ${workspaceArg})`,
    )
  }

  return lines.join('\n')
}

export interface ExtractValidationOptions {
  target: ExtractionTarget
  technique: ExtractionTechnique
  bundleMode?: BundleMode
  minify?: boolean
  /** Mark opaque external modules explicitly to prevent AST pruning on them if simulating prebundled CJS. */
  skipPrunePaths?: string[]
  /** Extra CSS/UI assertions */
  customComponentTokens?: string[]
}

export async function extractValidation(
  options: ExtractValidationOptions,
): Promise<ExtractionResult> {
  const startMs = performance.now()
  const bundleMode = options.bundleMode ?? 'schema-only'
  const {technique} = options
  const entryCode = buildVirtualEntryCode(options.target, bundleMode)

  const preLoweringDiagnosticsByFile = new Map<string, ExtractionDiagnostic[]>()
  let prunedPropertiesCount = 0
  let prunedImportsCount = 0

  const skipPruneSet = new Set((options.skipPrunePaths ?? []).map((p) => path.resolve(p)))

  const plugin: Plugin = {
    name: `validation-extractor-${technique}`,

    async resolveId(source, importer, extra) {
      if (source === VIRTUAL_ENTRY_ID) {
        return VIRTUAL_ENTRY_ID
      }

      if (technique !== 'treeshake-vanilla') {
        if (source === 'sanity') return VIRTUAL_SANITY_ID
        if (source === 'sanity/media-library') return VIRTUAL_MEDIA_LIBRARY_ID
        if (UI_PLUGIN_SPECIFIERS.has(source)) {
          return `${VIRTUAL_UI_PLUGIN_PREFIX}${source}`
        }
      }

      if (technique === 'stub-imports') {
        if (isCssModule(source)) {
          return `${VIRTUAL_CSS_MODULE_PREFIX}${source}`
        }
        if (isCssOrAsset(source)) {
          return `${VIRTUAL_EMPTY_CSS_PREFIX}${source}`
        }
        if (matchesAnyUiPackage(source)) {
          return `${VIRTUAL_PROXY_STUB_PREFIX}${source}`
        }
      }

      if (technique === 'treeshake-headless-sanity' && isCssOrAsset(source)) {
        return isCssModule(source)
          ? `${VIRTUAL_CSS_MODULE_PREFIX}${source}`
          : `${VIRTUAL_EMPTY_CSS_PREFIX}${source}`
      }

      if (technique === 'ast-prune' && isCssOrAsset(source)) {
        // Under ast-prune, unused CSS imports are removed by AST/treeshake.
        // If a CSS module IS still imported because validation captured a class name,
        // resolve to a sentinel virtual module so the chunk audit flags FORBIDDEN_MODULE_RETAINED.
        const resolvedCss =
          importer && !importer.startsWith('\0')
            ? path.resolve(path.dirname(importer), source)
            : source
        return `${VIRTUAL_CSS_MODULE_PREFIX}${resolvedCss}`
      }

      if (technique === 'ast-prune' && matchesAnyUiPackage(source)) {
        // Let Rolldown resolve real package or mark external if missing, so chunk audit detects retention!
        try {
          const resolved = requireFromSpike.resolve(source)
          return {id: resolved, external: false}
        } catch {
          return undefined
        }
      }

      // When virtual modules import workspace/package dependencies (e.g. runtime.ts, @sanity/*),
      // anchor resolution at PACKAGE_JSON_ANCHOR so pnpm strict node_modules resolves cleanly.
      if (importer && importer.startsWith('\0')) {
        return this.resolve(source, PACKAGE_JSON_ANCHOR, {
          ...extra,
          skipSelf: true,
        })
      }

      return undefined
    },

    load(id) {
      if (id === VIRTUAL_ENTRY_ID) {
        return {code: entryCode, moduleType: 'ts'}
      }
      if (id === VIRTUAL_SANITY_ID) {
        return {code: HEADLESS_SANITY_SHIM_CODE, moduleType: 'js'}
      }
      if (id === VIRTUAL_MEDIA_LIBRARY_ID) {
        return {code: HEADLESS_MEDIA_LIBRARY_SHIM_CODE, moduleType: 'js'}
      }
      if (id.startsWith(VIRTUAL_UI_PLUGIN_PREFIX)) {
        const pluginName = id.slice(VIRTUAL_UI_PLUGIN_PREFIX.length)
        return {code: HEADLESS_PLUGIN_NOOP_SHIM_CODE(pluginName), moduleType: 'js'}
      }
      if (id.startsWith(VIRTUAL_PROXY_STUB_PREFIX)) {
        return {code: PROXY_UI_STUB_CODE, moduleType: 'js'}
      }
      if (id.startsWith(VIRTUAL_CSS_MODULE_PREFIX)) {
        return {code: CSS_MODULE_STUB_CODE, moduleType: 'js'}
      }
      if (id.startsWith(VIRTUAL_EMPTY_CSS_PREFIX)) {
        return {code: EMPTY_CSS_STUB_CODE, moduleType: 'js'}
      }
      return undefined
    },

    transform(code, id) {
      if (technique !== 'ast-prune') return undefined
      if (id.startsWith('\0')) return undefined
      if (isCoreSanityRuntimeFile(id)) return undefined
      if (skipPruneSet.has(path.resolve(id))) return undefined

      const cleanId = id.split('?', 1)[0] ?? id
      if (!/\.(ts|tsx|js|jsx|mts|mjs|cts|cjs)$/i.test(cleanId)) return undefined

      const pruned = pruneColocatedSchemaAst(cleanId, code)
      prunedPropertiesCount += pruned.prunedPropertiesCount
      prunedImportsCount += pruned.prunedImportsCount
      if (pruned.preLoweringDiagnostics.length > 0) {
        const existing = preLoweringDiagnosticsByFile.get(id) ?? []
        preLoweringDiagnosticsByFile.set(id, [...existing, ...pruned.preLoweringDiagnostics])
      }

      if (!pruned.changed) return undefined
      return {code: pruned.code}
    },
  }

  let treeshake: boolean | TreeshakingOptions = true
  if (technique !== 'baseline') {
    treeshake = {
      moduleSideEffects: [
        {test: /\.(css|scss|sass|less|styl|svg|png|jpe?g|webp|woff2?)$/i, sideEffects: false},
        {
          test: /(?:[\\/]node_modules[\\/]|^)(?:react|react-dom|react-is|react-rx|@sanity[\\/]ui|ui5|@sanity\+ui@5|@sanity[\\/]icons|styled-components|@portabletext[\\/]editor)/,
          sideEffects: false,
        },
        ...(technique === 'treeshake-vanilla' || technique === 'treeshake-headless-sanity'
          ? [{test: /.*/, sideEffects: false}]
          : []),
      ],
      manualPureFunctions: PURE_FUNCTIONS,
      propertyReadSideEffects: false,
      unknownGlobalSideEffects: false,
      annotations: true,
      commonjs: true,
    }
  }

  const external: Array<string | RegExp> =
    bundleMode === 'schema-only' ? SCHEMA_ONLY_EXTERNALS : [/^node:/]

  const diagnostics: ExtractionDiagnostic[] = []
  const bufferedWarnings: Array<{code?: string; id?: string; message: string}> = []
  let outputCode = ''
  const retainedModulesSet = new Set<string>()
  const importedExternalsSet = new Set<string>()
  const renderedUserModules: Array<{id: string; code: string}> = []
  const retainedShimExports = new Map<string, string[]>()

  const bundle = await rolldown({
    input: VIRTUAL_ENTRY_ID,
    plugins: [plugin],
    external,
    platform: bundleMode === 'standalone' ? 'neutral' : 'node',
    resolve: {
      conditionNames: ['monorepo', 'import', 'module', 'browser', 'default'],
      mainFields: ['module', 'main'],
    },
    treeshake,
    shimMissingExports: technique === 'stub-imports',
    onLog(level, log) {
      if (level === 'warn' && log.code === 'EMPTY_BUNDLE') return
      if (technique === 'stub-imports' && log.code === 'MISSING_EXPORT') return
      if (log.code === 'CIRCULAR_DEPENDENCY') return
      if (log.code === 'MODULE_LEVEL_DIRECTIVE') return
      if (level === 'warn' && technique !== 'ast-prune') return
      if (level === 'warn') {
        bufferedWarnings.push({
          code: log.code,
          id: log.id,
          message: log.message,
        })
      }
    },
  })

  try {
    const generated = await bundle.generate({
      format: 'esm',
      minify: options.minify ?? false,
      codeSplitting: false,
    })

    for (const item of generated.output) {
      if (item.type !== 'chunk') continue
      outputCode = item.code
      for (const imp of item.imports) {
        importedExternalsSet.add(imp)
      }
      for (const [modId, rendered] of Object.entries(item.modules)) {
        retainedModulesSet.add(modId)
        if (modId === VIRTUAL_SANITY_ID || modId.startsWith(VIRTUAL_UI_PLUGIN_PREFIX)) {
          retainedShimExports.set(modId, rendered.renderedExports)
        }
        if (isUserOrPluginModule(modId) && rendered.code) {
          renderedUserModules.push({id: modId, code: rendered.code})
        }
      }
    }
  } finally {
    await bundle.close()
  }

  const retainedModules = [...retainedModulesSet]
  for (const w of bufferedWarnings) {
    if (w.id && !retainedModulesSet.has(w.id) && !isUserOrPluginModule(w.id)) {
      continue
    }
    diagnostics.push({
      code: 'UNRESOLVED_SCHEMA_OR_PARSE',
      severity: 'warning',
      message: w.message,
      file: w.id ?? VIRTUAL_ENTRY_ID,
    })
  }
  const userRetainedModules = retainedModules.filter(isUserOrPluginModule)
  const forbiddenModules: string[] = []

  const allModuleCandidates = [...retainedModules, ...importedExternalsSet]
  for (const modId of allModuleCandidates) {
    // Allow our own proxy stubs in T2 to be recorded transparently as UI stubs vs unshaken UI.
    const cleanMod = modId.startsWith(VIRTUAL_CSS_MODULE_PREFIX)
      ? modId.slice(VIRTUAL_CSS_MODULE_PREFIX.length)
      : modId.startsWith(VIRTUAL_PROXY_STUB_PREFIX)
        ? modId.slice(VIRTUAL_PROXY_STUB_PREFIX.length)
        : modId

    for (const {label, pattern} of FORBIDDEN_MODULE_PATTERNS) {
      if (pattern.test(cleanMod)) {
        forbiddenModules.push(`${label}: ${cleanMod}`)
        diagnostics.push({
          code: 'FORBIDDEN_MODULE_RETAINED',
          severity: 'error',
          message: `UI/CSS module "${label}" survived into extracted validation bundle (${cleanMod}).`,
          file: cleanMod,
          detail: label,
        })
        break
      }
    }
  }

  // Audit surviving user/plugin module code for currentUser, unguarded browser globals, and UI hooks
  for (const modId of retainedModules) {
    const pre = preLoweringDiagnosticsByFile.get(modId)
    if (pre) diagnostics.push(...pre)
  }
  for (const rendered of renderedUserModules) {
    diagnostics.push(...auditRetainedModuleCode(rendered.id, rendered.code))
  }

  const sanityShimExports = retainedShimExports.get(VIRTUAL_SANITY_ID) ?? []
  for (const exp of sanityShimExports) {
    if (FORBIDDEN_SANITY_EXPORTS.has(exp)) {
      diagnostics.push({
        code: 'FORBIDDEN_SANITY_IMPORT',
        severity: 'error',
        message: `Studio UI hook/helper "${exp}" from 'sanity' survived into validation code.`,
        file: 'sanity',
        detail: exp,
      })
    }
  }

  for (const [modId, exps] of retainedShimExports.entries()) {
    if (!modId.startsWith(VIRTUAL_UI_PLUGIN_PREFIX)) continue
    const pkg = modId.slice(VIRTUAL_UI_PLUGIN_PREFIX.length)
    for (const exp of exps) {
      if (FORBIDDEN_UI_PLUGIN_EXPORTS.has(exp)) {
        diagnostics.push({
          code: 'FORBIDDEN_SANITY_IMPORT',
          severity: 'error',
          message: `Studio UI symbol "${exp}" from '${pkg}' survived into validation code.`,
          file: pkg,
          detail: exp,
        })
      }
    }
  }

  if (options.customComponentTokens) {
    for (const token of options.customComponentTokens) {
      if (outputCode.includes(token)) {
        diagnostics.push({
          code: 'FORBIDDEN_MODULE_RETAINED',
          severity: 'error',
          message: `Custom UI component token "${token}" leaked into emitted validation bundle.`,
          file: 'bundle',
          detail: token,
        })
      }
    }
  }

  const durationMs = performance.now() - startMs
  const bytes = Buffer.byteLength(outputCode, 'utf8')
  const gzipBytes = gzipSync(outputCode).byteLength

  return {
    technique,
    bundleMode,
    code: outputCode,
    bytes,
    gzipBytes,
    durationMs,
    retainedModules,
    userRetainedModules,
    forbiddenModules,
    diagnostics,
    prunedPropertiesCount,
    prunedImportsCount,
  }
}
