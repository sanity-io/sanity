/**
 * In-repo oxlint jsPlugin with import and export style rules that oxlint has no built-in rule
 * for. Loaded from `.oxlintrc.json` via the `jsPlugins` entry named `@repo/imports`.
 */

/**
 * Require a top-level `export type {A, B}` when every specifier of an export declaration has an
 * inline `type` qualifier (`export {type A, type B}`).
 *
 * The export counterpart of `typescript/no-import-type-side-effects`, which oxlint and
 * typescript-eslint only implement for imports: under `verbatimModuleSyntax` (and in Node's
 * type stripping) `export {type A} from './a'` leaves `export {} from './a'` behind, which still
 * loads `./a`. Exports that mix values and types keep their inline qualifiers
 * (`export {a, type B}`).
 */
const noExportTypeSideEffects = {
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Require a top-level `export type` when every specifier of an export has an inline `type` qualifier',
    },
    fixable: 'code',
    messages: {
      preferTopLevel:
        'Every specifier of this export is a type. Use a top-level `export type {…}` instead of inline `type` qualifiers.',
    },
    schema: [],
  },
  create(context) {
    return {
      ExportNamedDeclaration(node) {
        if (node.exportKind === 'type' || node.declaration || node.specifiers.length === 0) return
        if (!node.specifiers.every((specifier) => specifier.exportKind === 'type')) return

        context.report({
          node,
          messageId: 'preferTopLevel',
          fix(fixer) {
            const exportKeywordEnd = node.range[0] + 'export'.length
            return [
              fixer.insertTextAfterRange([node.range[0], exportKeywordEnd], ' type'),
              ...node.specifiers.map((specifier) =>
                fixer.removeRange([specifier.range[0], specifier.local.range[0]]),
              ),
            ]
          },
        })
      },
    }
  },
}

export default {
  meta: {name: '@repo/oxlint-plugin-imports'},
  rules: {
    'no-export-type-side-effects': noExportTypeSideEffects,
  },
}
