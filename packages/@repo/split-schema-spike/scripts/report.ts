import {fileURLToPath} from 'node:url'

import {buildValidationBundle} from '../src/build.ts'

const schemaFile = fileURLToPath(new URL('../fixtures/sanity.schema.ts', import.meta.url))

const variants = [
  {resolveFrom: 'monorepo', runtime: 'bundled'},
  {resolveFrom: 'published', runtime: 'bundled'},
  {resolveFrom: 'monorepo', runtime: 'external'},
] as const

for (const {resolveFrom, runtime} of variants) {
  const bundle = await buildValidationBundle({schemaFile, resolveFrom, runtime})
  process.stdout.write(
    `${JSON.stringify(
      {
        resolveFrom,
        runtime,
        sizes: bundle.sizes,
        modules: bundle.modules.length,
        packages: bundle.packages.slice(0, 15),
        buildMs: Math.round(bundle.buildMs),
        purity: bundle.purity,
      },
      null,
      2,
    )}\n`,
  )
}
