/**
 * `packages/sanity/src/_exports/deprecatedExports.json` lists the runtime names each public entry
 * of the built `sanity` marks `@deprecated`, for the CLI to report their use. When a deprecation
 * changes, build `sanity` and run `pnpm --filter @repo/test-dts-exports generate:deprecated-exports`.
 */
import fs from 'node:fs'

import {expect, test} from 'vitest'

import {
  DEPRECATED_EXPORTS_FILE,
  readDeprecatedExports,
} from '../deprecated-exports/deprecatedExports'

test(
  'deprecatedExports.json lists the deprecated runtime exports of the built entries',
  {timeout: 180_000},
  () => {
    expect(
      JSON.parse(fs.readFileSync(DEPRECATED_EXPORTS_FILE, 'utf8')),
      'Out of date: run `pnpm --filter @repo/test-dts-exports generate:deprecated-exports`',
    ).toEqual(readDeprecatedExports())
  },
)
