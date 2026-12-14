/**
 * The theme of a workspace.
 *
 * The Studio is themed by one shared stylesheet of CSS custom properties, and dark mode comes from
 * `light-dark()`, so a workspace no longer carries a JavaScript theme object. The only thing a
 * theme can still do is override those custom properties, which `buildLegacyTheme` uses to carry
 * the legacy colors. The `color`, `fonts` and `v2` fields exist so that the result of `buildTheme`
 * from `@sanity/ui/theme` still type-checks as a workspace `theme`. Studio ignores them.
 *
 * @public
 * @deprecated – Will be removed in upcoming major version
 * */
export interface StudioTheme {
  /** @internal */
  __dark?: boolean
  /** @internal */
  __legacy?: boolean
  /**
   * Custom properties the Studio sets on the document root, over the shared theme.
   *
   * @internal
   */
  __cssVariables?: Readonly<Record<`--${string}`, string>>
  /** Ignored: pass colors as CSS custom properties through `buildLegacyTheme` instead. */
  color?: unknown
  /** Ignored: pass fonts as CSS custom properties through `buildLegacyTheme` instead. */
  fonts?: unknown
  /** Ignored. */
  v2?: unknown
}

/**
 * Used to specify light or dark mode, or to respect system settings (prefers-color-scheme media
 * query) use 'system'
 * @public
 */
export type StudioColorScheme = 'light' | 'dark' | 'system'

/**
 * Used to specify light or dark mode, or to respect system settings (prefers-color-scheme media
 * query) use 'system'
 * @public
 * @deprecated Use `StudioColorScheme` instead
 */
export type StudioThemeColorSchemeKey = StudioColorScheme
