# Browser baseline

Sanity Studio v7 supports the browsers of [Baseline 2026](https://web.dev/baseline): every browser version that supports all the web platform features that were Baseline Newly available by the end of 2026. That is the current and recent versions of Chrome, Edge, Firefox and Safari on desktop, iOS and Android, and the browsers built on their engines. The baseline stays the same for the whole of v7, and the next major picks a new Baseline year.

## Where it's declared

Every published package declares the baseline in the `browserslist` field of its `package.json`:

```json
"browserslist": ["node >=24.11", "baseline 2026 with downstream"]
```

[`baseline 2026 with downstream`](https://browsersl.ist/#q=baseline+2026+with+downstream) is the browserslist query. The `node` entry is for the parts of the packages that also run in Node.js, such as the CLI and schema validation.

## What follows from it

- **Studio's CSS and its CDN build target exactly these browsers.** The `bundle.css` of the npm packages, and the code and CSS that auto-updating studios load from the Sanity CDN, are lowered for the browser versions the query resolves to, and no further.
- **Contributors can use any Baseline 2026 feature** without a fallback, a polyfill or a feature check. A feature that only becomes Baseline in 2027 or later still needs one.
- **Plugin authors** can target the same browsers with the same query.

## For contributors

- **The `browserslist` field is the only source.** `pnpm normalize-pkgfields` writes it and `packages/@repo/test-exports/test/browserslist.test.mjs` checks it. Change the query there, never in a build config.
- **The builds take the field as it is where they can.** tsdown gets it as the `target` of the CSS pipelines of the published `bundle.css` and resolves it with browserslist. Vite rejects a Baseline query, so the CDN bundle's `build.target` goes through `viteBuildTarget` in `@repo/browser-targets`, which resolves the query to the oldest version of each browser. browserslist only knows the browser versions in its data, so a browser whose Baseline 2026 version is newer than that data drops out until the data is updated.
- **The published JS keeps the `engines.node` target.** Node.js 24.11 ships an older V8 than every Baseline 2026 engine, so code that also runs in Node.js sticks to what Node.js 24.11 supports.

## Older browsers

A studio can still run in browsers older than the baseline, if you build it yourself for older targets, load polyfills and turn off auto-updates. [Run Sanity Studio in older browsers](./dev/studio-e2e-testing/OLDER_BROWSERS.md) describes the setup, which the end-to-end tests run in Chrome 120, Firefox 121 and WebKit from January 2024.
