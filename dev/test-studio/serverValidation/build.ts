/**
 * Builds the shared validation bundle into one self-contained module, and fails if anything in it
 * reaches for Studio UI code: what the Functions deploy must run without a browser or React.
 *
 * Run with `pnpm tsx serverValidation/build.ts` from `dev/test-studio`.
 */
import {fileURLToPath} from 'node:url'

import {build, type Plugin} from 'vite'

const UI_MODULES = /^(react|react-dom|styled-components|@sanity\/ui|@sanity\/icons|sanity)(\/|$)/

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

await build({
  configFile: false,
  logLevel: 'info',
  plugins: [rejectUiImports()],
  build: {
    outDir: fileURLToPath(new URL('./dist', import.meta.url)),
    emptyOutDir: true,
    minify: false,
    target: 'node22',
    lib: {
      entry: fileURLToPath(new URL('./bundle.ts', import.meta.url)),
      formats: ['es'],
      fileName: () => 'validation-bundle.mjs',
    },
  },
})
