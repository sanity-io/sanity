import {cssVarName, LAYERS, type Layer, type ResolvedTheme} from '../tokens.ts'
import {GENERATED_NOTE} from './css.ts'

const EXPORT_NAMES: Record<Layer, string> = {
  primitive: 'primitives',
  semantic: 'semantic',
  component: 'components',
}

/**
 * `tokens.stylex.ts`: one `defineVars` group per layer. Keys are the literal `--sanity-*` names, so
 * StyleX keeps them instead of hashing, and the variables match every other adapter. Colours are
 * `light-dark()`. Media queries cannot read variables, so the breakpoints are `defineConsts`.
 */
export function stylexTokens(theme: ResolvedTheme): string {
  const groups = LAYERS.map((layer) => {
    const entries = theme.tokens
      .filter((t) => t.layer === layer)
      .map((t) => `  ${JSON.stringify(cssVarName(t.path))}: ${JSON.stringify(t.css)},`)
      .join('\n')
    return `export const ${EXPORT_NAMES[layer]} = stylex.defineVars({\n${entries}\n})`
  })
  const media = theme.tokens
    .filter((t) => t.path.startsWith('media.'))
    .map(
      (t) => `  ${t.path.replace('.', '')}: ${JSON.stringify(`@media (min-width: ${t.light})`)},`,
    )
    .join('\n')
  return `// ${GENERATED_NOTE}
import * as stylex from '@stylexjs/stylex'

${groups.join('\n\n')}

export const media = stylex.defineConsts({
${media}
})
`
}
