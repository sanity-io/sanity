import path from 'node:path'
import {fileURLToPath} from 'node:url'

import {RuleTester} from 'oxlint/plugins-dev'
import {describe, it} from 'vitest'

import plugin from '../src/index.mjs'

RuleTester.describe = describe
RuleTester.it = it

const rootDir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fixtures/pkg')

/** A test case for a file at `file` (relative to the fixture package) */
const at = (file, code) => ({code, filename: path.join(rootDir, file)})

const outsideEntry = (source) => ({messageId: 'outsideEntry', data: {source}})

const tester = new RuleTester()

tester.run('no-css-import-outside-entry', plugin.rules['no-css-import-outside-entry'], {
  valid: [
    at('src/_exports/index.ts', `import '@sanity/ui/styles.css'`),
    at('src/_exports/nested/entry.ts', `import 'some-package/styles.css'`),
    at('src/index.ts', `import './components/global.css'`),
    at('src/index.tsx', `export * from 'some-package/styles.css'`),
    // A Panda `.css.ts` module imported without its extension
    at('src/components/Button.tsx', `import {button} from './Button.css'`),
    at('src/components/Button.tsx', `export {button} from './Button.css'`),
    // CSS modules are compiled into the JS that imports them
    at('src/components/Button.tsx', `import * as styles from './Button.module.css'`),
    // Type-only imports emit nothing
    at('src/components/Button.tsx', `import type {default as css} from 'some-package/styles.css'`),
    at('src/components/Button.tsx', `import data from './data.json'`),
    at('src/components/Button.tsx', `const mod = import(someVariable)`),
  ],
  invalid: [
    {
      ...at('src/components/Table.tsx', `import '@portabletext/plugin-table/ui/styles.css'`),
      errors: [outsideEntry('@portabletext/plugin-table/ui/styles.css')],
    },
    {
      ...at('src/components/Button.tsx', `import './global.css'`),
      errors: [outsideEntry('./global.css')],
    },
    {
      ...at('src/components/Button.tsx', `export * from 'some-package/styles.css'`),
      errors: [outsideEntry('some-package/styles.css')],
    },
    {
      ...at('src/components/Button.tsx', `const load = () => import('some-package/styles.css')`),
      errors: [outsideEntry('some-package/styles.css')],
    },
    // A file named like an entry, but not at an entry location
    {
      ...at('src/components/index.ts', `import 'some-package/styles.css'`),
      errors: [outsideEntry('some-package/styles.css')],
    },
  ],
})
