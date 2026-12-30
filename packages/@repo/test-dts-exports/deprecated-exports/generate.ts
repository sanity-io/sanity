/**
 * Writes `packages/sanity/src/_exports/deprecatedExports.json`: see `./deprecatedExports.ts`.
 */
import fs from 'node:fs'

import {DEPRECATED_EXPORTS_FILE, readDeprecatedExports} from './deprecatedExports'

const deprecated = readDeprecatedExports()
fs.writeFileSync(DEPRECATED_EXPORTS_FILE, `${JSON.stringify(deprecated, null, 2)}\n`)
for (const [entry, names] of Object.entries(deprecated)) {
  console.log(`${entry}: ${names.length}`)
}
