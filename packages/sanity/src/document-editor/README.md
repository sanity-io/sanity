# Document editor

The document editor renders an editable document: the form, and the pieces around it that make it
editable. The folder is a sibling of `src/core` and `src/structure`, and both may import it, so any
tool can render the editor. It is moving here from `src/structure/panes/document` one piece at a
time. Nothing in this folder is exported from a package entry.

## Import rules

The `boundaries` policies in `.oxlintrc.json` enforce these:

- Import `src/core`, `sanity/_singletons`, the router entries and `src/ui-components`.
- Never import `src/structure` or `sanity/structure`. Structure imports the editor, and passes in
  what is specific to Structure.
- Import public core names from their declaring modules, not from the `sanity` or `sanity/i18n`
  entries.
- `src/core` may import this folder: components with a dynamic `import()` of a `.lazy.ts`
  entrypoint, and types with an `import type {…}` statement (the rule reads an inline `{type …}` as a
  value). A static import of a value is rejected for now, because the editor imports core, so it
  would be circular, and because it would add the editor to what every studio downloads before login.
  The one exception is `i18n/index.ts`, the small definition of the editor's strings, which core
  registers. That file may not import anything else from this folder statically, which
  `first-load.test.mjs` checks.

## Context

`useDocumentEditor()` reads `DocumentPaneContext` from `sanity/_singletons`, the same context
Structure's `useDocumentPane()` reads. Plugins and document actions that call `useDocumentPane()`
see the same document as the editor.

`DocumentEditorRoot` provides that context. The tool that renders the editor passes it a
`DocumentEditorHost` (`host.ts`) and the pane that shows the document, and renders the document
layout inside it. The pane's params come from `PaneRouterContext`.

`useDocumentEditorLayoutComponent()` returns that layout: `DocumentEditorLayout`, composed with the
`document.components.layout` middleware. The layout renders the header and `DocumentEditorBody`
inside the host's `Pane`, so the tool decides how the pane is sized and laid out.

The context value types stay in `src/structure/panes/document/DocumentPaneContext.ts`, because
some fields are typed with Structure's public types (views and menu items). The editor reads them
through the singleton contexts.

## Rendering the editor outside Structure

`DocumentEditor` renders the whole editor (header, form, footer actions and inspectors) for one
document. Load it lazily, through a `DocumentEditor.lazy.ts` entrypoint that re-exports it as
`default`:

```ts
// DocumentEditor.lazy.ts
export {DocumentEditor as default} from './DocumentEditor'
```

```tsx
const DocumentEditor = lazy(() => import('../document-editor/DocumentEditor.lazy'))

<DocumentEditor documentId="article-1" documentType="article" features={{perspectivePicker: false}} />
```

- **Params.** There is no pane router, so `DocumentEditor` provides `PaneRouterContext` itself and
  keeps the pane's params (the open inspector, the selected view, the history revision) in memory.
  Pass `params` and `onParamsChange` to own them, or `defaultParams` to only seed them: params kept
  in memory start over from `defaultParams` when `documentId` or `documentType` changes. Sticky
  params, like `displayInlineChanges`, still go to the studio router.
- **Links.** Child and reference links, and editing a reference, navigate the `edit` intent, so they
  open the document wherever the studio resolves intents. Split panes, closing the pane and the back
  link do nothing, and the header hides their buttons. `onClose` runs when the document is deleted.
- **Host.** `DEFAULT_DOCUMENT_EDITOR_HOST` (`defaultHost/`) renders a plain pane: no split views,
  split panes or back button, no maximized pane, a plain preview for incoming references and no
  breadcrumb. Pass `host` to replace it, and `features` to turn off pieces of the default host:
  `perspectivePicker: false` hides the header's perspectives, for a tool that picks the version
  itself.
- **Actions, badges and inspectors.** The default ones are registered by `structureTool()`, so a
  studio without it shows only what other plugins register.

## Translations

Strings use the `document-editor` locale namespace. Core registers it for every workspace, in
`prepareI18n` (`src/core/i18n/i18nConfig.ts`), so a tool that renders the editor registers nothing.
The en-US strings are in `i18n/resources.ts` and load on demand. The namespace constant is in
`src/core/i18n/localeNamespaces.ts`.
