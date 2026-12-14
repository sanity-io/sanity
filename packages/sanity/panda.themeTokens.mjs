import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'

/**
 * The shared Sanity theme's `@sanity/ui` 5 adapter (`@repo/eval-sanity-theme/ui5/sanity-theme.css`)
 * as Panda `globalCss`, so its tokens ship inside `sanity/bundle.css`. The theme package is private
 * and never published, so the built library must not import it.
 *
 * The adapter is a flat list of rules (`:root` and `.sui-tone-*`) holding custom properties. Each
 * selector is doubled to win over the same selectors in `ui5/styles.css`, whichever stylesheet the
 * page loads first. Plain JavaScript, because Panda's config loader parses files that read
 * `import.meta.url` before stripping types.
 */
export function loadThemeTokensGlobalCss() {
  const require = createRequire(import.meta.url)
  const source = readFileSync(
    require.resolve('@repo/eval-sanity-theme/ui5/sanity-theme.css'),
    'utf8',
  ).replace(/\/\*[\s\S]*?\*\//g, '')

  /** @type {Record<string, Record<string, string>>} */
  const css = {}
  for (const [, selector, body] of source.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    /** @type {Record<string, string>} */
    const declarations = {}
    for (const declaration of body.split(';')) {
      const colon = declaration.indexOf(':')
      if (colon === -1) continue
      const property = declaration.slice(0, colon).trim()
      const value = declaration.slice(colon + 1).trim()
      if (property && value) declarations[property] = value
    }
    const doubled = selector
      .split(',')
      .map((part) => part.trim())
      .map((part) => (part === ':root' ? ':root:root' : `${part}${part}`))
      .join(', ')
    css[doubled] = declarations
  }
  return css
}
