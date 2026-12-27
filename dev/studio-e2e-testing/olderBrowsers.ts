import {fileURLToPath} from 'node:url'

import {type InlineConfig, type Plugin} from 'vite'

const polyfills = fileURLToPath(new URL('./polyfills.ts', import.meta.url))

/**
 * Builds the studio for older browsers and loads ./polyfills.ts before it.
 * Use it as the `vite` option of `defineCliConfig` in sanity.cli.ts.
 */
export function olderBrowsers(config: InlineConfig): InlineConfig {
  return {
    ...config,
    // Vite's name for the browsers that support every Baseline Widely available feature (30
    // months in all major browsers). Vite 8 resolves it to Chrome 111, Firefox 114 and Safari
    // 16.4, older than what `sanity build` targets by default. An unset `cssTarget` follows
    // `target`.
    build: {...config.build, target: 'baseline-widely-available', cssTarget: undefined},
    // `sanity build` keeps `light-dark()` as it is, which Chrome before 123 and Safari before 17.5
    // don't support. Excluding nothing lets Lightning CSS lower it to variables Studio sets.
    css: {...config.css, lightningcss: {...config.css?.lightningcss, exclude: 0}},
    plugins: [...(config.plugins ?? []), loadPolyfillsFirst()],
  }
}

// `sanity build` writes index.html itself, so the polyfills get their own entry chunk and a
// script tag in front of the studio's. Importing them from sanity.config.ts would be too late:
// the studio's own modules run first.
function loadPolyfillsFirst(): Plugin {
  let polyfillsChunk = ''
  return {
    name: 'load-polyfills-first',
    apply: 'build',
    buildStart() {
      // `sanity preview` reads the base path from the first script tag that loads a file named
      // `sanity-*`, so the name keeps that working
      polyfillsChunk = this.emitFile({type: 'chunk', id: polyfills, name: 'sanity-polyfills'})
    },
    generateBundle: {
      order: 'post',
      handler(_options, bundle) {
        const html = bundle['index.html']
        const entry = Object.values(bundle).find(
          (file) =>
            file.type === 'chunk' && file.facadeModuleId?.endsWith('.sanity/runtime/app.js'),
        )
        if (html?.type !== 'asset' || !entry) {
          this.error('Could not find the index.html and the studio entry chunk to load polyfills')
        }
        const source = String(html.source)
        if (source.includes('type="importmap"')) {
          this.warn(
            'Auto-updating studios load the CSS of Studio from the Sanity CDN, built for current ' +
              'browsers only. Set `deployment.autoUpdates` to `false` in sanity.cli.ts.',
          )
        }
        const entryScript = source.match(
          new RegExp(`<script[^>]*\\ssrc="([^"]*)${entry.fileName.replaceAll('.', '\\.')}"[^>]*>`),
        )
        if (!entryScript) {
          this.error(`Could not find the script tag of ${entry.fileName} in index.html`)
        }
        const src = `${entryScript[1]}${this.getFileName(polyfillsChunk)}`
        html.source = source.replace(
          entryScript[0],
          `<script src="${src}" type="module"></script>${entryScript[0]}`,
        )
      },
    },
  }
}
