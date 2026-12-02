# Run Sanity Studio in older browsers

Sanity Studio v7 supports [Baseline 2026](https://web.dev/baseline) browsers: current and recent versions of Chrome, Edge, Firefox and Safari. `sanity build` and auto-updating studios build Studio for exactly those browsers. If some of your editors are stuck on older browser versions, for example on managed devices that don't update, you can build your studio for older browsers yourself. You set the build targets in your Vite configuration, add polyfills, and turn off auto-updates.

The setup on this page targets Vite's `baseline-widely-available`: the browsers that support every feature that has worked in all major browsers for 30 months. That is the target `sanity build` used before Studio v7. Vite 8 resolves it to Chrome and Edge 111, Firefox 114 and Safari 16.4, and a later Vite version may move it forward.

Sanity tests this setup on every change to Studio v7. The end-to-end tests build a studio exactly as this page describes and run it in these browsers:

| Browser                | Tested version           | Released      |
| ---------------------- | ------------------------ | ------------- |
| Chrome and Edge        | 120                      | December 2023 |
| Firefox                | 121                      | December 2023 |
| Safari (macOS and iOS) | WebKit from January 2024 | January 2024  |

Safari itself can't run in those tests, so Safari is covered by a WebKit development build from January 2024, which already has some features Safari only shipped in 17.4. Versions between the build targets and the tested versions get code and CSS they can parse, but they aren't tested and can lack features no build step can add. Firefox before 121, for example, doesn't support the `:has()` CSS selector. If a Studio release needs a change to the setup, this page is updated with it.

## What the setup changes

Studio is written for Baseline 2026 browsers. An older browser lacks three things it needs:

- **JavaScript syntax.** `sanity build` compiles your studio for Studio's own baseline. Setting `build.target` compiles it for older browsers too.
- **Web APIs.** Firefox before 125 has no `Intl.Segmenter`, and Studio does not load without it. Firefox before 124 and Safari before 17.4 have no `AbortSignal.any`. Firefox before 142 and Safari before 26 have no `URLPattern`, which the Presentation tool uses. A polyfills file adds them, and it runs before Studio.
- **CSS.** Chrome before 123 and Safari before 17.5 don't support the `light-dark()` CSS function, which Studio uses for its colors. With the CSS target set, the build rewrites it and other newer CSS into CSS these browsers understand.

The setup has these limits:

- **Auto-updates must be off.** An auto-updating studio loads Studio's code and CSS from the Sanity CDN, where they're built for Baseline 2026. Your configuration can't change them, so older browsers fail to run them. With auto-updates off, your build contains Studio, and you upgrade Studio by updating the `sanity` package and deploying again.
- **Only builds get the setup.** `sanity build` and `sanity deploy` apply it, `sanity dev` doesn't. Develop in a current browser, and try older browsers on a build: run `sanity build` and then `sanity preview`.
- **Every browser downloads the polyfills.** They add about 50 kB (compressed) to the first load, most of it the `Intl.Segmenter` polyfill. Browsers that have an API natively skip its polyfill.
- **Plugins aren't covered.** A plugin can use web APIs or CSS that these browsers lack. Test your studio with its plugins in the oldest browsers your editors use, and add polyfills to `polyfills.ts` if a plugin needs them.

## Set it up

### 1. Install the polyfills

```sh
npm install @formatjs/intl-segmenter urlpattern-polyfill
```

### 2. Add the polyfills file

Create `polyfills.ts` next to `sanity.cli.ts`:

**polyfills.ts**

```typescript
// Loaded before Sanity Studio by `olderBrowsers()` in olderBrowsers.ts. Each polyfill checks for
// the native API first, so browsers that have it run none of this code.

// Firefox before 125
import '@formatjs/intl-segmenter/polyfill.js'
// Firefox before 142 and Safari before 26
import 'urlpattern-polyfill'

// Firefox before 124 and Safari before 17.4
if (typeof AbortSignal.any !== 'function') {
  AbortSignal.any = function any(signals: AbortSignal[]): AbortSignal {
    const controller = new AbortController()
    const aborted = signals.find((signal) => signal.aborted)
    if (aborted) {
      controller.abort(aborted.reason)
      return controller.signal
    }
    for (const signal of signals) {
      signal.addEventListener('abort', () => controller.abort(signal.reason), {
        once: true,
        signal: controller.signal,
      })
    }
    return controller.signal
  }
}
```

### 3. Add the build configuration

Create `olderBrowsers.ts` next to `sanity.cli.ts`. It sets the build target to `baseline-widely-available`, has Lightning CSS rewrite `light-dark()`, and loads `polyfills.ts` before Studio. To build for other browsers, set `target` to a list of browser versions instead, such as `['chrome120', 'firefox121', 'safari17.2']`:

**olderBrowsers.ts**

```typescript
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
```

The file imports types from `vite`, which `sanity` installs. If TypeScript reports that it can't find the module, add `vite` to your `devDependencies`.

### 4. Use it in sanity.cli.ts

Turn auto-updates off and pass `olderBrowsers` as the `vite` option:

**sanity.cli.ts**

```typescript
import {defineCliConfig} from 'sanity/cli'

import {olderBrowsers} from './olderBrowsers'

export default defineCliConfig({
  api: {
    projectId: '<your-project-id>',
    dataset: '<your-dataset>',
  },
  deployment: {autoUpdates: false},
  vite: olderBrowsers,
})
```

If your `vite` option already changes the configuration, apply `olderBrowsers` to its result, for example `vite: (config) => olderBrowsers(mergeConfig(config, yourConfig))` with `mergeConfig` from `vite`.

### 5. Build and deploy

Run `sanity deploy`, or `sanity build` if you host the studio yourself. In the built `dist/index.html`, a script that loads `static/sanity-polyfills-<hash>.js` comes right before the studio's own script.

## Troubleshooting

- **"Intl.Segmenter is not a constructor" in Firefox, or "Can't find variable: URLPattern" in Safari.** The polyfills didn't load before Studio. Check that `sanity.cli.ts` passes `olderBrowsers` as the `vite` option, and that you deployed a new build.
- **The build warns that auto-updating studios load the CSS of Studio from the Sanity CDN.** Set `deployment.autoUpdates` to `false` in `sanity.cli.ts`.
- **The build fails with "Could not find the script tag".** A newer version of the Sanity CLI writes `index.html` differently. Update to the latest version of this page.
