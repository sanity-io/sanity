import {mkdir, writeFile} from 'node:fs/promises'
import path from 'node:path'
import {performance} from 'node:perf_hooks'
import {fileURLToPath} from 'node:url'
import {gzipSync} from 'node:zlib'

import {type OutputChunk, rolldown} from 'rolldown'
import {parseAst} from 'rolldown/parseAst'

const VIRTUAL_ENTRY = '\0split-schema-validation-entry'

const HEADLESS_RUNTIME = fileURLToPath(new URL('./headless.ts', import.meta.url))

/** Module paths that must never reach the bundle */
const BANNED_MODULES: readonly RegExp[] = [
  /[/\\]node_modules[/\\](react|react-dom|react-is|react-rx|scheduler)[/\\]/,
  /[/\\]node_modules[/\\]@sanity[/\\](ui|icons)[/\\]/,
  /[/\\]node_modules[/\\](styled-components|@emotion[/\\][^/\\]+|@pandacss[/\\][^/\\]+)[/\\]/,
  /[/\\]packages[/\\]sanity[/\\]/,
  /[/\\]packages[/\\]@sanity[/\\](ui|icons)[/\\]/,
  /\.(tsx|jsx|css|scss|svg|png)$/,
]

/** Code that would mean React, a UI library or the Studio slipped in */
const BANNED_CODE: readonly RegExp[] = [
  /react\.createElement/,
  /react\/jsx-runtime/,
  /__REACT_DEVTOOLS_GLOBAL_HOOK__/,
  /ReactCurrentDispatcher|__CLIENT_INTERNALS_DO_NOT_USE/,
  /styled-components/,
  /@sanity\/ui/,
]

/** Browser globals the bundle must not touch: it runs in Node, Workers and Functions */
const DOM_GLOBALS = [
  'window',
  'document',
  'navigator',
  'localStorage',
  'sessionStorage',
  'HTMLElement',
  'customElements',
  'requestAnimationFrame',
] as const

export interface BundleSizes {
  rawBytes: number
  minifiedBytes: number
  /** gzip level 9 of the minified bundle */
  gzipBytes: number
}

export interface GlobalUse {
  /** Reads of the global, outside `typeof` */
  reads: number
  /** `typeof` checks: a read is feature detection when the code checks first */
  typeofChecks: number
}

export interface BundlePurity {
  clean: boolean
  bannedModules: string[]
  bannedCode: string[]
  /** Browser globals the code references */
  domGlobals: Record<string, GlobalUse>
  /** Browser globals read without a `typeof` check anywhere in the bundle */
  unguardedDomGlobals: string[]
  /**
   * Imports left in the bundle. It must have none, besides the runtime when it is external: the
   * client is passed in, not imported.
   */
  imports: string[]
}

export interface ValidationBundle {
  code: string
  minifiedCode: string
  sizes: BundleSizes
  /** Modules in the bundle, relative to the repository */
  modules: string[]
  /** Unminified bytes each package contributes, largest first */
  packages: {name: string; bytes: number; modules: number}[]
  /** Wall time of the unminified and the minified builds together */
  buildMs: number
  purity: BundlePurity
  file?: string
}

export interface BuildOptions {
  /** The `sanity.schema.ts` that exports the model */
  schemaFile: string
  /** The export that holds the model. `model` by default. */
  exportName?: string
  /** Writes `validation.mjs` here */
  outDir?: string
  /**
   * `monorepo` bundles `@sanity/*` from source, as the tests compile the Studio side; `published`
   * bundles their built `lib`, as an app outside the monorepo would.
   */
  resolveFrom?: 'monorepo' | 'published'
  /**
   * `bundled` makes a file that runs on its own. `external` leaves out the validation runtime, for
   * a host that loads it once and runs the rules of many studios with it.
   */
  runtime?: 'bundled' | 'external'
}

/** The validation runtime and its dependencies, left as imports with `runtime: 'external'` */
const RUNTIME_PACKAGES =
  /^(@sanity\/(schema|types|validation|util)|rxjs|i18next|lodash-es|date-fns)(\/|$)/

const REPO_ROOT = path.resolve(fileURLToPath(new URL('.', import.meta.url)), '../../../..')

function packageOf(id: string): string {
  const parts = id.split(/[/\\]/)
  const modules = parts.lastIndexOf('node_modules')
  if (modules !== -1) {
    const name = parts[modules + 1] ?? id
    return name.startsWith('@') ? `${name}/${parts[modules + 2]}` : name
  }
  const packages = parts.lastIndexOf('packages')
  if (packages !== -1) {
    const name = parts[packages + 1] ?? id
    return name.startsWith('@') ? `${name}/${parts[packages + 2]}` : name
  }
  return id.startsWith('\0') ? 'entry' : path.relative(REPO_ROOT, id)
}

function packageBreakdown(chunk: OutputChunk): ValidationBundle['packages'] {
  const byPackage = new Map<string, {bytes: number; modules: number}>()
  for (const [id, info] of Object.entries(chunk.modules)) {
    const name = packageOf(id)
    const entry = byPackage.get(name) ?? {bytes: 0, modules: 0}
    entry.bytes += info.renderedLength
    entry.modules++
    byPackage.set(name, entry)
  }
  return [...byPackage]
    .map(([name, entry]) => ({name, ...entry}))
    .toSorted((a, b) => b.bytes - a.bytes)
}

type AstNode = {type: string; [key: string]: unknown}

function isNode(value: unknown): value is AstNode {
  return typeof value === 'object' && value !== null && typeof (value as AstNode).type === 'string'
}

/** Whether an identifier at `key` of `parent` names a variable, rather than a property or label */
function isReference(parent: AstNode | undefined, key: string): boolean {
  if (!parent) return true
  switch (parent.type) {
    case 'MemberExpression':
      return key !== 'property' || parent.computed === true
    case 'Property':
    case 'MethodDefinition':
    case 'PropertyDefinition':
      return key !== 'key' || parent.computed === true
    case 'LabeledStatement':
    case 'BreakStatement':
    case 'ContinueStatement':
    case 'ImportSpecifier':
    case 'ImportDefaultSpecifier':
    case 'ImportNamespaceSpecifier':
    case 'ExportSpecifier':
      return false
    default:
      return true
  }
}

/**
 * Counts the browser globals the code reads. The code is minified, so local variables are renamed
 * and an identifier with a global's name is the global.
 */
function findGlobalUses(code: string, names: readonly string[]): Record<string, GlobalUse> {
  const wanted = new Set(names)
  const uses: Record<string, GlobalUse> = {}
  const visit = (node: AstNode, parent: AstNode | undefined, key: string) => {
    if (node.type === 'Identifier' && wanted.has(node.name as string) && isReference(parent, key)) {
      const use = (uses[node.name as string] ??= {reads: 0, typeofChecks: 0})
      if (parent?.type === 'UnaryExpression' && parent.operator === 'typeof') use.typeofChecks++
      else use.reads++
    }
    for (const [childKey, child] of Object.entries(node)) {
      if (Array.isArray(child)) {
        for (const item of child) if (isNode(item)) visit(item, node, childKey)
      } else if (isNode(child)) {
        visit(child, node, childKey)
      }
    }
  }
  visit(parseAst(code) as unknown as AstNode, undefined, '')
  return uses
}

function audit(chunk: OutputChunk, allowedImports: RegExp | undefined): BundlePurity {
  const bannedModules = chunk.moduleIds.filter((id) => BANNED_MODULES.some((re) => re.test(id)))
  const bannedCode = BANNED_CODE.filter((re) => re.test(chunk.code)).map(String)
  const domGlobals = findGlobalUses(chunk.code, DOM_GLOBALS)
  const unguardedDomGlobals = Object.entries(domGlobals)
    .filter(([, use]) => use.reads > 0 && use.typeofChecks === 0)
    .map(([name]) => name)
  const imports = [...chunk.imports, ...chunk.dynamicImports].filter(
    (specifier) => !allowedImports?.test(specifier),
  )
  return {
    clean:
      bannedModules.length === 0 &&
      bannedCode.length === 0 &&
      unguardedDomGlobals.length === 0 &&
      imports.length === 0,
    bannedModules,
    bannedCode,
    domGlobals,
    unguardedDomGlobals,
    imports,
  }
}

/**
 * Bundles `sanity.schema.ts` as it is, with the headless validator, into one ESM file that needs no
 * Studio, React or DOM. Nothing is pruned or stubbed: if the model imported UI code, it would be in
 * the bundle and the audit would fail.
 */
export async function buildValidationBundle(options: BuildOptions): Promise<ValidationBundle> {
  const {
    schemaFile,
    exportName = 'model',
    outDir,
    resolveFrom = 'monorepo',
    runtime = 'bundled',
  } = options
  const external = runtime === 'external' ? RUNTIME_PACKAGES : undefined
  const entry = [
    `import {${exportName} as model} from ${JSON.stringify(path.resolve(schemaFile))}`,
    `import {createHeadlessValidator, toEvaluation} from ${JSON.stringify(HEADLESS_RUNTIME)}`,
    `export {model, toEvaluation}`,
    `export function createValidator() { return createHeadlessValidator(model) }`,
  ].join('\n')

  async function build(minify: boolean): Promise<OutputChunk> {
    const bundle = await rolldown({
      input: VIRTUAL_ENTRY,
      platform: 'neutral',
      treeshake: true,
      logLevel: 'silent',
      // Rolldown adds `customConditions` from the nearest tsconfig to `conditionNames`, and the
      // `monorepo` condition there would resolve `published` builds to source
      tsconfig: false,
      ...(external ? {external} : {}),
      resolve: {
        conditionNames:
          resolveFrom === 'monorepo'
            ? ['monorepo', 'import', 'module', 'default']
            : ['import', 'module', 'default'],
        mainFields: ['module', 'main'],
      },
      plugins: [
        {
          name: 'split-schema-entry',
          resolveId: (id) => (id === VIRTUAL_ENTRY ? id : null),
          load: (id) => (id === VIRTUAL_ENTRY ? entry : null),
        },
      ],
    })
    try {
      const {output} = await bundle.generate({format: 'esm', codeSplitting: false, minify})
      const chunks = output.filter((item): item is OutputChunk => item.type === 'chunk')
      if (chunks.length !== 1 || !chunks[0]) {
        throw new Error(`Expected one chunk, got ${chunks.length}`)
      }
      return chunks[0]
    } finally {
      await bundle.close()
    }
  }

  const started = performance.now()
  const raw = await build(false)
  const minified = await build(true)
  const buildMs = performance.now() - started

  const result: ValidationBundle = {
    code: raw.code,
    minifiedCode: minified.code,
    sizes: {
      rawBytes: Buffer.byteLength(raw.code),
      minifiedBytes: Buffer.byteLength(minified.code),
      gzipBytes: gzipSync(minified.code, {level: 9}).byteLength,
    },
    modules: minified.moduleIds.map((id) =>
      id.startsWith('\0') ? id : path.relative(REPO_ROOT, id).split(path.sep).join('/'),
    ),
    packages: packageBreakdown(raw),
    buildMs,
    purity: audit(minified, external),
  }

  if (outDir) {
    await mkdir(outDir, {recursive: true})
    result.file = path.join(outDir, 'validation.mjs')
    await writeFile(result.file, minified.code)
  }
  return result
}
