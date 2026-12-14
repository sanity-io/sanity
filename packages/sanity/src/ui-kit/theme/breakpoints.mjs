// The breakpoints of the Studio UI kit, read from the shared Sanity theme (`media.0`, `media.1`, …
// of `@repo/eval-sanity-theme/generated/resolved.json`): the one list the generators of the
// responsive classes (`props`, `typography`, `display`, `controls`) and of `theme/tokens.ts` take
// their breakpoints from. At runtime the same list is `kitScales.media` (`theme/tokens.ts`), which
// `resolveProps()` and `useMediaIndex()` read; `props/__tests__/resolveProps.test.ts` checks them
// against each other.
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const resolved = JSON.parse(
  fs.readFileSync(
    path.resolve(here, '../../../../@repo/eval-sanity-theme/generated/resolved.json'),
    'utf8',
  ),
)

/** Where each responsive array entry starts, in px: `MEDIA[n]` is the start of entry `n + 1`. */
export const MEDIA = Object.keys(resolved.light)
  .map((key) => /^media\.(\d+)$/.exec(key))
  .filter(Boolean)
  .sort((a, b) => Number(a[1]) - Number(b[1]))
  .map((match) => Number.parseFloat(resolved.light[match[0]]))

/** Index 0 is the base value, index n applies from `BREAKPOINTS[n]` px up. */
export const BREAKPOINTS = [0, ...MEDIA]
