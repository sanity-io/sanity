/**
 * In-repo oxlint jsPlugin with rules for studio code. Loaded from `.oxlintrc.json` via the
 * `jsPlugins` entry named `@repo/studio`.
 */

const INTERNALS = 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver'
const LAZY_ONLY = `${INTERNALS}/lazy`

/** @param {unknown} source */
function isDisallowedInternals(source) {
  if (typeof source !== 'string') return false
  return source.startsWith(`${INTERNALS}/`)
}

/** @param {{importKind?: string, exportKind?: string, specifiers?: {importKind?: string, exportKind?: string}[]}} node */
function isTypeOnly(node) {
  if (node.importKind === 'type' || node.exportKind === 'type') return true
  const specifiers = node.specifiers ?? []
  return (
    specifiers.length > 0 &&
    specifiers.every((s) => s.importKind === 'type' || s.exportKind === 'type')
  )
}

/**
 * Disallow static imports of the subpaths of the private internals entry in a studio config.
 *
 * A studio evaluates its config, and every module the config imports statically, before it
 * renders the login screen, so whatever the config imports is downloaded before the user has
 * signed in. Only the bare `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`
 * entry is meant for that: its subpaths split off what a studio does not need while it boots, and
 * `…/lazy` holds the internals that only lazily loaded code may use. Type-only imports and dynamic `import()` calls are fine.
 * The rule only sees the config's own imports; the `first-load` and `shell-load` tests in
 * `@repo/test-exports` check the whole graph.
 */
const noInternalsBeforeSignIn = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Disallow importing private internals subpaths in code that runs before sign-in',
    },
    messages: {
      lazyOnly: `\`${LAZY_ONLY}\` holds the internals that only lazily loaded code may use (the document stack: forms and inputs, field diffs, comments, document panes), and a studio config is evaluated before sign-in. Import its names from code behind a lazy boundary (a \`lazy()\` tool, input or document component, or a dynamic \`import()\` that destructures the names it uses).`,
      beforeSignIn: `\`{{source}}\` would be loaded before the login screen: a studio config, and every module it imports statically, is evaluated before sign-in, and of the private internals only \`${INTERNALS}\` may be part of that. Import the name from \`${INTERNALS}\` (moving it to packages/sanity/src/_exports/_dangerously_use_private_internals_that_do_not_follow_semver.ts if a studio needs it up front), or load the code that uses it with a dynamic \`import()\` so it is fetched after sign-in.`,
    },
    schema: [],
  },
  create(context) {
    /** @param {any} node */
    function check(node) {
      if (!node.source || !isDisallowedInternals(node.source.value) || isTypeOnly(node)) return
      context.report({
        node: node.source,
        messageId: node.source.value === LAZY_ONLY ? 'lazyOnly' : 'beforeSignIn',
        data: {source: node.source.value},
      })
    }
    return {
      ImportDeclaration: check,
      ExportNamedDeclaration: check,
      ExportAllDeclaration: check,
    }
  },
}

export default {
  meta: {name: '@repo/studio'},
  rules: {
    'no-internals-before-sign-in': noInternalsBeforeSignIn,
  },
}
