import * as fs from 'node:fs/promises'
import path from 'node:path'

import {parseSync} from 'oxc-parser'

const DEFAULT_VALIDATION_EXT_RE = /\.validation\.(ts|mts|js|mjs)$/i
const DISALLOWED_VALIDATION_JSX_RE = /\.validation\.(tsx|jsx)$/i
const DEFAULT_IGNORED_DIRS = new Set([
  'node_modules',
  '.git',
  '.sanity',
  '.next',
  'dist',
  'lib',
  'coverage',
  'storybook-static',
])

export interface DiscoveredValidationEntry {
  /** Absolute path on disk */
  absolutePath: string
  /** POSIX path relative to `rootDir` */
  relativePath: string
  hasDefaultExport: boolean
  namedExports: string[]
}

export interface DiscoverValidationOptions {
  /** Directory to recursively scan for `*.validation.{ts,mts,js,mjs}` files */
  rootDir: string
  /** Optional explicit entry file paths (absolute or relative to `rootDir`) */
  entries?: readonly string[]
  /** Extra directory names or relative path prefixes to skip */
  exclude?: readonly string[]
  /** Override filename matching predicate */
  matchFile?: (relativePosixPath: string) => boolean
}

function toPosixPath(p: string): string {
  return p.split(path.sep).join('/')
}

async function walkValidationFiles(
  dir: string,
  rootDir: string,
  excludeSet: ReadonlySet<string>,
  matchFile: (relativePosixPath: string) => boolean,
  found: string[],
  badJsxFiles: string[],
): Promise<void> {
  const entries = await fs.readdir(dir, {withFileTypes: true})
  entries.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name)
    const relPosix = toPosixPath(path.relative(rootDir, fullPath))

    if (excludeSet.has(entry.name) || excludeSet.has(relPosix)) {
      continue
    }

    if (entry.isDirectory()) {
      await walkValidationFiles(fullPath, rootDir, excludeSet, matchFile, found, badJsxFiles)
      continue
    }

    if (!entry.isFile()) continue

    if (DISALLOWED_VALIDATION_JSX_RE.test(entry.name)) {
      badJsxFiles.push(relPosix)
      continue
    }

    if (matchFile(relPosix)) {
      found.push(fullPath)
    }
  }
}

function inspectExports(filePath: string, source: string): {hasDefault: boolean; named: string[]} {
  const parsed = parseSync(filePath, source, {sourceType: 'module'})
  if (parsed.errors.length > 0) {
    throw new Error(
      `Failed to parse validation entrypoint "${filePath}": ${parsed.errors[0]?.message ?? 'syntax error'}`,
    )
  }

  let hasDefault = false
  const named: string[] = []

  for (const exp of parsed.module.staticExports) {
    for (const entry of exp.entries) {
      if (entry.isType) continue
      const kind = String(entry.exportName.kind)
      if (kind === 'Default') {
        hasDefault = true
      } else if (kind === 'Name' && entry.exportName.name) {
        if (entry.exportName.name === 'default') {
          hasDefault = true
        } else {
          named.push(entry.exportName.name)
        }
      }
    }
  }

  return {hasDefault, named}
}

/**
 * Deterministically discovers strict-boundary `*.validation.{ts,mts,js,mjs}` files
 * and verifies each file exposes at least one runtime export.
 */
export async function discoverValidationEntrypoints(
  options: DiscoverValidationOptions,
): Promise<DiscoveredValidationEntry[]> {
  const rootDir = path.resolve(options.rootDir)
  const excludeSet = new Set([...DEFAULT_IGNORED_DIRS, ...(options.exclude ?? [])])
  const matchFile =
    options.matchFile ?? ((relPosix: string) => DEFAULT_VALIDATION_EXT_RE.test(relPosix))

  let candidatePaths: string[] = []
  const badJsxFiles: string[] = []

  if (options.entries && options.entries.length > 0) {
    candidatePaths = options.entries.map((entry) =>
      path.isAbsolute(entry) ? path.resolve(entry) : path.resolve(rootDir, entry),
    )
    for (const fullPath of candidatePaths) {
      if (DISALLOWED_VALIDATION_JSX_RE.test(fullPath)) {
        badJsxFiles.push(toPosixPath(path.relative(rootDir, fullPath)))
      }
    }
  } else {
    await walkValidationFiles(rootDir, rootDir, excludeSet, matchFile, candidatePaths, badJsxFiles)
  }

  if (badJsxFiles.length > 0) {
    throw new Error(
      `Validation boundary files cannot use JSX/TSX extensions (.validation.tsx/.jsx): ${badJsxFiles.join(', ')}`,
    )
  }

  const normalized = candidatePaths
    .map((abs) => ({
      absolutePath: abs,
      relativePath: toPosixPath(path.relative(rootDir, abs)),
    }))
    .sort((a, b) =>
      a.relativePath < b.relativePath ? -1 : a.relativePath > b.relativePath ? 1 : 0,
    )

  const results: DiscoveredValidationEntry[] = []

  for (const item of normalized) {
    const source = await fs.readFile(item.absolutePath, 'utf8')
    const {hasDefault, named} = inspectExports(item.absolutePath, source)
    if (!hasDefault && named.length === 0) {
      throw new Error(
        `Validation entrypoint "${item.relativePath}" has no runtime exports. Export a module returned by \`defineValidationModule(...)\`.`,
      )
    }
    results.push({
      absolutePath: item.absolutePath,
      relativePath: item.relativePath,
      hasDefaultExport: hasDefault,
      namedExports: named,
    })
  }

  return results
}

/**
 * Generates the deterministic virtual ESM entrypoint bundled by Rolldown.
 */
export function buildVirtualValidationEntrySource(
  entries: readonly DiscoveredValidationEntry[],
  paths: {runtimeImport: string; runnerImport: string; hydrateImport: string},
): string {
  const imports = entries.map(
    (entry, idx) => `import * as _valMod_${idx} from ${JSON.stringify(entry.absolutePath)}`,
  )
  const moduleNamespaces = entries.map((_, idx) => `_valMod_${idx}`).join(', ')

  return [
    `import { collectValidationModules } from ${JSON.stringify(paths.runtimeImport)}`,
    `import { hydrateValidationSchema } from ${JSON.stringify(paths.hydrateImport)}`,
    `import { createValidationRunner } from ${JSON.stringify(paths.runnerImport)}`,
    ...imports,
    '',
    `export const validationModules = collectValidationModules([${moduleNamespaces}])`,
    `export const entrypointFiles = ${JSON.stringify(entries.map((e) => e.relativePath))}`,
    '',
    'export function createHeadlessValidator(manifestTypes, options = {}) {',
    '  return createValidationRunner({',
    '    ...options,',
    '    manifestTypes,',
    '    modules: validationModules,',
    '  })',
    '}',
    '',
    'export function hydrateHeadlessSchema(manifestTypes, options = {}) {',
    '  return hydrateValidationSchema({',
    '    ...options,',
    '    manifestTypes,',
    '    modules: validationModules,',
    '  })',
    '}',
    '',
    'export { collectValidationModules, hydrateValidationSchema, createValidationRunner }',
  ].join('\n')
}
