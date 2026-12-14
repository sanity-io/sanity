import {primitives, semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'

/**
 * The theme's variable groups, indexed by a name built at run time. `defineVars` types each name
 * on its own, which cannot be indexed with a `--sanity-space-${index}` string. Every value is the
 * `var()` of the token, or its literal when StyleX does not hash it.
 */
export const primitiveTokens = primitives as unknown as Readonly<Record<string, string>>
export const semanticTokens = semantic as unknown as Readonly<Record<string, string>>
