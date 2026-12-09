# Document editor

The document editor renders an editable document: the form, and the pieces around it that make it
editable. It lives outside `src/structure` so that tools other than Structure can render it, and it
is moving here from `src/structure/panes/document` one piece at a time. Nothing in this folder is
exported from a package entry.

## Import rules

The `boundaries` policies in `.oxlintrc.json` enforce these:

- Import `src/core`, `sanity/_singletons`, the router entries and `src/ui-components`.
- Never import `src/structure` or `sanity/structure`. Structure imports the editor, and passes in
  what is specific to Structure.
- Import public core names from their declaring modules, not from the `sanity` or `sanity/i18n`
  entries.
- `src/core` may not import this folder.

## Context

`useDocumentEditor()` reads `DocumentPaneContext` from `sanity/_singletons`, the same context
Structure's `useDocumentPane()` reads. Plugins and document actions that call `useDocumentPane()`
see the same document as the editor.

## Translations

Strings use the `document-editor` locale namespace. They live in core, because core may not import
this folder: the constant in `src/core/i18n/localeNamespaces.ts`, the en-US bundle and strings in
`src/core/i18n/bundles/document-editor`. Every plugin that renders the editor registers the bundle;
today that is `structureTool()`.
