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
- `src/core` may render the editor, but never imports this folder statically. The editor is built on
  core, so a static import back is circular. From anything the `sanity` entry loads up front, it
  also puts the editor in what every studio downloads before the login screen. A core tool that
  renders the editor loads it with `lazy(() => import(…))`, from a `.lazy.ts` entrypoint in this
  folder. There is no entrypoint yet, so the lint rule rejects every import from core: the first
  core tool that needs one adds it, with an exception for a dynamic import of that one file.

## Context

`useDocumentEditor()` reads `DocumentPaneContext` from `sanity/_singletons`, the same context
Structure's `useDocumentPane()` reads. Plugins and document actions that call `useDocumentPane()`
see the same document as the editor.

## Translations

Strings use the `document-editor` locale namespace. Core registers it for every workspace, in
`prepareI18n` (`src/core/i18n/i18nConfig.ts`), so a tool that renders the editor registers nothing.
That is a static import, so the bundle lives in core too: the constant in
`src/core/i18n/localeNamespaces.ts`, the en-US strings in `src/core/i18n/bundles/document-editor`.
The strings themselves load on demand.
