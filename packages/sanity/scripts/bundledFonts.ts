import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {dirname, resolve} from 'node:path'

import {type TsdownPlugin} from 'tsdown'

const FONTS_SPECIFIER = '@repo/eval-sanity-theme/css/fonts.css'
const FONTS_DIR = 'fonts'

/**
 * The theme's fonts as the two builds of the package ship them, from one source: the stylesheet
 * `@repo/eval-sanity-theme/css/fonts.css` and the `@fontsource` stylesheets it imports. Only
 * woff2 is kept, which every browser the package supports reads. `@font-face` rules reference
 * the files relative to the stylesheet they are prepended to, as `fonts/<name>`.
 */
export function collectThemeFonts(): {fontFaces: string; fonts: Map<string, Buffer>} {
  const fonts = new Map<string, Buffer>()
  const entry = createRequire(import.meta.url).resolve(FONTS_SPECIFIER)
  const entryRequire = createRequire(entry)
  const sheets: string[] = []

  for (const [, specifier] of readFileSync(entry, 'utf8').matchAll(/@import\s+['"]([^'"]+)['"]/g)) {
    const file = entryRequire.resolve(specifier)
    const css = readFileSync(file, 'utf8')
    sheets.push(
      css.replace(/src:\s*([^;]+);/g, (_declaration, sources: string) => {
        const woff2 = sources
          .split(/,\s*(?=url\()/)
          .filter((source) => source.includes('.woff2'))
          .map((source) =>
            source.replace(/url\(\.\/files\/([^)]+\.woff2)\)/, (_url, name: string) => {
              fonts.set(name, readFileSync(resolve(dirname(file), 'files', name)))
              return `url(./${FONTS_DIR}/${name})`
            }),
          )
        return `src: ${woff2.join(', ')};`
      }),
    )
  }
  if (fonts.size === 0) throw new Error(`collectThemeFonts(): no woff2 files found in ${entry}`)
  return {fontFaces: `${sheets.join('\n')}\n`, fonts}
}

/**
 * Ships the theme's fonts with a package build, inside its stylesheet. `@repo/eval-sanity-theme`
 * is private and unpublished, so no built file can import its stylesheet: this prepends the
 * `@font-face` rules to the stylesheet asset of the bundle (`bundle.css` of the package build,
 * `index.css` of the CDN bundle) and emits the woff2 files to `fonts/`, which the rules reference
 * relative to that stylesheet. The stylesheet has to be in the bundle already, so the plugin
 * runs after the one that emits it.
 *
 * @param stylesheet - the file name of the stylesheet asset the fonts are prepended to
 */
export function bundledFonts(stylesheet: string): TsdownPlugin & {enforce: 'post'} {
  let collected: ReturnType<typeof collectThemeFonts> | undefined

  return {
    name: 'sanity-bundled-fonts',
    enforce: 'post',
    buildStart() {
      collected = collectThemeFonts()
    },
    generateBundle(_options, bundle) {
      const asset = bundle[stylesheet]
      if (asset?.type !== 'asset' || !collected) {
        this.error(
          `bundledFonts(): ${stylesheet} is not in the bundle yet. It is emitted by the Panda CSS plugin, which has to run before this one.`,
        )
      }
      asset.source = `${collected.fontFaces}\n${String(asset.source)}`
      for (const [name, source] of collected.fonts) {
        this.emitFile({type: 'asset', fileName: `${FONTS_DIR}/${name}`, source})
      }
    },
  }
}
