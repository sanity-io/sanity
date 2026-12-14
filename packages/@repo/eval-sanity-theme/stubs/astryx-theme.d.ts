// The part of `@astryxdesign/core/theme` (0.7.22) that the generated `sanity.theme.ts` uses, so the base
// type-checks it without installing Astryx. tsconfig.json maps the module here; the Astryx arm removes
// the mapping once it installs the real package, which then checks the token names too.

type TokenValue = string | [light: string, dark: string]

interface TypographyRole {
  family?: string
  fallbacks?: string
}

export interface DefineThemeInput {
  name: string
  typography?: {body?: TypographyRole; heading?: TypographyRole; code?: TypographyRole}
  tokens?: Partial<Record<`--${string}`, TokenValue>>
}

export interface DefinedTheme {
  readonly name: string
}

export declare function defineTheme(input: DefineThemeInput): DefinedTheme
