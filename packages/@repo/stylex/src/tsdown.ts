import {type TsdownPlugin} from 'tsdown'

const STYLEX_IMPORT = /from\s*['"]@stylexjs\/stylex['"]/
const RE_DTS = /\.d\.[cm]?ts$/

/**
 * Injects `import "<specifier>"` into every entry chunk that reaches a module with StyleX styles,
 * the way `@sanity/pandacss-tsdown-plugin`'s `inject` does for Panda modules. The StyleX plugin
 * appends its CSS to that stylesheet, and without this an entry whose graph has no Panda module
 * left would load none of it. Register it before the StyleX plugin, which removes the import.
 */
export function stylexCssInject({specifier}: {specifier: string}): TsdownPlugin {
  const styledModules = new Set<string>()
  return {
    name: '@repo/stylex:css-inject',
    buildStart() {
      styledModules.clear()
    },
    transform: {
      order: 'pre',
      handler(code, id) {
        if (STYLEX_IMPORT.test(code)) styledModules.add(id)
        else styledModules.delete(id)
        return null
      },
    },
    renderChunk(code, chunk, outputOptions, meta) {
      if (!chunk.isEntry || RE_DTS.test(chunk.fileName) || chunk.name.endsWith('.d')) return null
      if (outputOptions.format !== 'es' || !reachesStyledModule(chunk, meta.chunks)) return null
      const statement = `import ${JSON.stringify(specifier)};\n`
      if (meta.magicString) return meta.magicString.prepend(statement)
      return {code: statement + code}
    },
  }

  function reachesStyledModule(
    entry: {fileName: string; moduleIds: string[]; imports: string[]; dynamicImports: string[]},
    chunks: Record<string, typeof entry>,
  ): boolean {
    const seen = new Set<string>()
    const queue = [entry]
    for (let chunk = queue.pop(); chunk; chunk = queue.pop()) {
      if (seen.has(chunk.fileName)) continue
      seen.add(chunk.fileName)
      if (chunk.moduleIds.some((id) => styledModules.has(id))) return true
      for (const imported of [...chunk.imports, ...chunk.dynamicImports]) {
        const next = chunks[imported]
        if (next) queue.push(next)
      }
    }
    return false
  }
}
