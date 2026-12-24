/**
 * Builds what runs outside the Studio into self-contained modules: the Functions that the blueprint
 * deploys, and the script that runs the same code against the dataset. Fails if anything in them
 * reaches for Studio UI code, or if a rule in the schema cannot run without the Studio.
 *
 * Run with `pnpm tsx serverValidation/build.ts` from `dev/test-studio`.
 */
import {fileURLToPath} from 'node:url'

import {build, type Plugin} from 'vite'

import {buildValidationFunctions} from '../../../packages/@sanity/validation/src/build'
import {outlinedSchemaPlugin} from './outlinedSchemaPlugin'

const UI_MODULES =
  /^(react|react-dom|styled-components|@sanity\/ui|@sanity\/icons|sanity|ui5)(\/|$)/

function rejectUiImports(): Plugin {
  return {
    name: 'reject-ui-imports',
    enforce: 'pre',
    resolveId(source, importer) {
      if (UI_MODULES.test(source)) {
        throw new Error(`The validation bundle must not import ${source} (from ${importer})`)
      }
      return null
    },
  }
}

const source = (path: string) => fileURLToPath(new URL(path, import.meta.url))

const {schemaVersion} = await buildValidationFunctions({
  schema: source('./schema/index.ts'),
  outDir: source('./dist/functions'),
})
console.log(`Built the Functions with schema version ${schemaVersion}`)

await build({
  configFile: false,
  logLevel: 'info',
  plugins: [rejectUiImports(), outlinedSchemaPlugin()],
  build: {
    outDir: source('./dist/simulate'),
    emptyOutDir: true,
    minify: false,
    target: 'node22',
    ssr: true,
    rolldownOptions: {
      input: {index: source('./simulate.ts')},
      output: {entryFileNames: '[name].js', chunkFileNames: 'chunks/[name].js'},
    },
  },
  ssr: {noExternal: true},
})
