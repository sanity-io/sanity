import fs from 'node:fs'
import path from 'node:path'

import {ResolverFactory} from 'rolldown/experimental'

/** Shared by the builds and the analysis, so that both find the same file for an import. */
export const RESOLVE_OPTIONS = {
  conditionNames: ['monorepo', 'import', 'module', 'default'],
  mainFields: ['module', 'main'],
}

export function stripQuery(id: string): string {
  const q = id.indexOf('?')
  return q === -1 ? id : id.slice(0, q)
}

function isInside(dir: string, file: string): boolean {
  const relative = path.relative(dir, file)
  return !relative.startsWith('..') && !path.isAbsolute(relative)
}

/**
 * Resolves the imports whose source belongs to the schema: relative ones, and those that reach into
 * `schemaRootDir` through `paths` in a tsconfig or `imports` in a package.json. Packages are left to
 * the bundler.
 */
export function createSourceFileResolver(
  schemaRootDir?: string,
): (fromFile: string, specifier: string) => string | undefined {
  const resolver = new ResolverFactory({
    ...RESOLVE_OPTIONS,
    tsconfig: 'auto',
    extensions: ['.tsx', '.ts', '.jsx', '.js', '.mts', '.mjs', '.cts', '.cjs', '.json'],
    extensionAlias: {
      '.js': ['.js', '.ts', '.tsx'],
      '.jsx': ['.jsx', '.tsx'],
      '.mjs': ['.mjs', '.mts'],
      '.cjs': ['.cjs', '.cts'],
    },
  })
  const rootDirs =
    schemaRootDir && fs.existsSync(schemaRootDir)
      ? [schemaRootDir, fs.realpathSync(schemaRootDir)]
      : []

  return (fromFile, specifier) => {
    const file = resolver.resolveFileSync(stripQuery(fromFile), specifier).path
    if (!file || file.includes(`${path.sep}node_modules${path.sep}`)) return undefined
    const isOwnSource = specifier.startsWith('.') || rootDirs.some((dir) => isInside(dir, file))
    return isOwnSource ? stripQuery(file) : undefined
  }
}
