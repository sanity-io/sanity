// The part of `@stylexjs/stylex` the generated `tokens.stylex.ts` files use, so the base type-checks
// them without installing StyleX. tsconfig.json maps the module here; the StyleX arm removes the
// mapping once it installs the real package.

export type VarGroup<T extends Record<string, string>> = {readonly [K in keyof T]: string}

export declare function defineVars<const T extends Record<string, string>>(vars: T): VarGroup<T>

export declare function defineConsts<const T extends Record<string, string | number>>(consts: T): T
