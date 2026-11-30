import {existsSync} from 'node:fs'
import path from 'node:path'

/**
 * In-repo oxlint jsPlugin with rules for how published packages import stylesheets. Loaded from
 * `.oxlintrc.json` via the `jsPlugins` entry named `@repo/css`.
 */

const RE_ENTRY_FILE = /[\\/]src[\\/](?:_exports[\\/].+|index\.[cm]?[jt]sx?)$/
const RE_QUERY = /\?.*$/
const TS_EXTENSIONS = ['.ts', '.tsx', '.mts', '.cts']

/**
 * Whether `source`, imported from `filename`, is a stylesheet. CSS modules are compiled into the
 * JS that imports them, and a relative `./X.css` that resolves to a `X.css.ts` Panda module is
 * TypeScript, so neither counts.
 */
function isStylesheet(source, filename) {
  const specifier = source.replace(RE_QUERY, '')
  if (!specifier.endsWith('.css') || specifier.endsWith('.module.css')) return false
  if (!specifier.startsWith('.')) return true
  const resolved = path.resolve(path.dirname(filename), specifier)
  return !TS_EXTENSIONS.some((extension) => existsSync(resolved + extension))
}

/**
 * Allow stylesheet imports only in package entry files (`src/_exports/*` and `src/index.*`).
 *
 * A published module that imports CSS has side effects, so `package.json#sideEffects` has to list
 * the chunk it is emitted into. Entry files are emitted under stable names, but any other module
 * can land in a content-hashed chunk whose name changes on every build, and bundlers then drop
 * its stylesheet.
 */
const noCssImportOutsideEntry = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Disallow stylesheet imports outside package entry files',
    },
    messages: {
      outsideEntry:
        "Move the import of '{{source}}' to the entry files that load this module (src/_exports/* or src/index.ts). A stylesheet imported anywhere else can end up in a content-hashed chunk that package.json#sideEffects cannot list by a stable name, so bundlers drop the stylesheet.",
    },
    schema: [],
  },
  create(context) {
    const filename = context.filename
    if (RE_ENTRY_FILE.test(filename)) return {}

    function check(node) {
      if (node.importKind === 'type' || node.exportKind === 'type') return
      const source = node.source
      if (source?.type !== 'Literal' || typeof source.value !== 'string') return
      if (!isStylesheet(source.value, filename)) return
      context.report({node, messageId: 'outsideEntry', data: {source: source.value}})
    }

    return {
      ImportDeclaration: check,
      ExportAllDeclaration: check,
      ExportNamedDeclaration: check,
      ImportExpression: check,
    }
  },
}

export default {
  meta: {name: '@repo/oxlint-plugin-css'},
  rules: {
    'no-css-import-outside-entry': noCssImportOutsideEntry,
  },
}
