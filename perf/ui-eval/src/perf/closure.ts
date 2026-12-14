import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'

import {parseSync} from 'oxc-parser'

export interface ClosureFile {
  /** Relative to the entry's directory. */
  file: string
  raw: number
  gzip: number
  brotli: number
  /** Source modules bundled into the chunk, from its sourcemap (`null` without one). */
  sourceModules: number | null
}

export interface ClosureResult {
  entry: string
  files: ClosureFile[]
  /** Bare specifiers the closure imports but does not contain (externals). */
  externals: string[]
  totals: {
    files: number
    raw: number
    gzip: number
    brotli: number
    sourceModules: number | null
  }
}

/** Static import and re-export specifiers of an ES module. Dynamic `import()` is not followed. */
export function staticImportSpecifiers(filename: string, code: string): string[] {
  const {module, errors} = parseSync(filename, code)
  if (errors.length > 0 && module.staticImports.length === 0) {
    throw new Error(`cannot parse ${filename}: ${errors[0]?.message}`)
  }
  const specifiers = new Set<string>()
  for (const entry of module.staticImports) specifiers.add(entry.moduleRequest.value)
  for (const entry of module.staticExports) {
    for (const item of entry.entries) {
      if (item.moduleRequest) specifiers.add(item.moduleRequest.value)
    }
  }
  return [...specifiers]
}

function isRelative(specifier: string): boolean {
  return specifier.startsWith('./') || specifier.startsWith('../') || specifier.startsWith('/')
}

function countSourceModules(file: string): number | null {
  const mapFile = `${file}.map`
  if (!fs.existsSync(mapFile)) return null
  try {
    const map = JSON.parse(fs.readFileSync(mapFile, 'utf8')) as {sources?: string[]}
    return map.sources?.length ?? null
  } catch {
    return null
  }
}

export function compressedSizes(buffer: Buffer): {raw: number; gzip: number; brotli: number} {
  return {
    raw: buffer.length,
    gzip: zlib.gzipSync(buffer, {level: 6}).length,
    brotli: zlib.brotliCompressSync(buffer, {
      params: {[zlib.constants.BROTLI_PARAM_QUALITY]: 11},
    }).length,
  }
}

/**
 * The static import closure of an ES module entry: every file reachable through static `import`
 * and `export … from` statements, which is what a browser downloads before the entry evaluates.
 * Bare specifiers are externals (import-mapped by the host) and are listed, not followed.
 */
export function walkStaticClosure(entryFile: string): ClosureResult {
  const root = path.dirname(entryFile)
  const seen = new Set<string>()
  const externals = new Set<string>()
  const queue = [path.resolve(entryFile)]
  const files: ClosureFile[] = []
  while (queue.length > 0) {
    const file = queue.shift() as string
    if (seen.has(file)) continue
    seen.add(file)
    const buffer = fs.readFileSync(file)
    files.push({
      file: path.relative(root, file),
      ...compressedSizes(buffer),
      sourceModules: countSourceModules(file),
    })
    for (const specifier of staticImportSpecifiers(file, buffer.toString('utf8'))) {
      if (!isRelative(specifier)) {
        externals.add(specifier)
        continue
      }
      const target = path.resolve(path.dirname(file), specifier.split('?')[0])
      if (!seen.has(target)) queue.push(target)
    }
  }
  files.sort((a, b) => b.raw - a.raw)
  const withMaps = files.filter((file) => file.sourceModules !== null)
  return {
    entry: path.basename(entryFile),
    files,
    externals: [...externals].sort(),
    totals: {
      files: files.length,
      raw: files.reduce((sum, file) => sum + file.raw, 0),
      gzip: files.reduce((sum, file) => sum + file.gzip, 0),
      brotli: files.reduce((sum, file) => sum + file.brotli, 0),
      sourceModules:
        withMaps.length === 0
          ? null
          : withMaps.reduce((sum, file) => sum + (file.sourceModules ?? 0), 0),
    },
  }
}
