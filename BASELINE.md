# Browser baseline

Sanity Studio v6 supports the browsers of [Baseline 2024](https://web.dev/baseline): every browser version that supports all the web platform features that were Baseline Newly available by the end of 2024. That is the current and recent versions of Chrome, Edge, Firefox and Safari on desktop and mobile, and the browsers built on their engines. Studio v7 moves to Baseline 2026.

## Where it's declared

Every published package declares the baseline in the `browserslist` field of its `package.json`:

```json
"browserslist": ["node >=22.12", "baseline 2024"]
```

[`baseline 2024`](https://browsersl.ist/#q=baseline+2024) is the browserslist query. The `node` entry is for the parts of the packages that also run in Node.js, such as the CLI and schema validation.

## What follows from it

- **The CDN build targets these browsers.** The code and CSS that auto-updating studios load from the Sanity CDN are lowered for the browser versions the query resolves to, and no further.
- **Plugin authors** can target the same browsers with the same query.

## Older browsers

A studio can still run in browsers older than the baseline, if you build it yourself for older targets, load polyfills and turn off auto-updates. [Run Sanity Studio in older browsers](https://www.sanity.io/docs/help/older-browsers) describes the setup.
