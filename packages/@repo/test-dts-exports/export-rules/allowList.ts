import {type ExportRulesAllowList} from './engine'

/**
 * Temporary exceptions to the export rules in `engine.ts`, on this branch.
 *
 * - `internalOnPublicEntries`: an `@internal` name a public entry keeps exporting until the
 *   Linear ticket decides whether it becomes `@public`, `@beta`, `@alpha` or `@internal`. Every
 *   name needs a reason and that ticket.
 * - `publicOnInternalEntries`: a `@public`, `@beta` or `@alpha` name that an internal entry has
 *   to export, with a reason and, when one decides it, the Linear ticket. The internals entry and
 *   its subpaths take none.
 * - `runtimeDuplicates`: a runtime export of the internals entry that another entry has to
 *   export at runtime too, keyed by that other entry, with a reason.
 * - `duplicates`: a name more than one entry exports, keyed by the entry of a copy that is
 *   neither its home nor `@deprecated`, with the reason it stays. Only `main` applies this rule.
 * - `movedTypes`: a type that v6 exports from a public entry and this branch exports only from
 *   the internals entry, with the evidence that nothing outside sanity-io/sanity and
 *   sanity-io/plugins uses it (a GitHub search and the third-party plugins on npm).
 *
 * A listed name that no longer breaks its rule fails the test until it is removed.
 */
export const EXPORT_RULES_ALLOW_LIST: ExportRulesAllowList = {
  internalOnPublicEntries: {
    'sanity': {
      defineDocumentFieldAction: {
        reason: 'v7 graduates this to `@hidden @beta` on `sanity`.',
        ticket: 'SAPP-5162',
      },
      ProjectOrganizationData: {
        reason: 'v7 graduates this to `@hidden @beta` on `sanity`.',
        ticket: 'SAPP-5162',
      },
      SystemVariant: {
        reason: 'v7 graduates this to `@hidden @beta` on `sanity`.',
        ticket: 'SAPP-5162',
      },
    },
    'sanity/structure': {
      CustomComponentPaneNode: {
        reason: 'v7 graduates this to `@hidden @beta` on `sanity/structure`.',
        ticket: 'SAPP-5162',
      },
      DocumentListPaneNode: {
        reason: 'v7 graduates this to `@hidden @beta` on `sanity/structure`.',
        ticket: 'SAPP-5162',
      },
      DocumentPaneNode: {
        reason: 'v7 graduates this to `@hidden @beta` on `sanity/structure`.',
        ticket: 'SAPP-5162',
      },
      DocumentPaneProviderProps: {
        reason: 'v7 graduates this to `@hidden @beta` on `sanity/structure`.',
        ticket: 'SAPP-5162',
      },
      IncomingReferencesOptions: {
        reason: 'v7 graduates this to `@hidden @beta` on `sanity/structure`.',
        ticket: 'SAPP-5162',
      },
      ListPaneNode: {
        reason: 'v7 graduates this to `@hidden @beta` on `sanity/structure`.',
        ticket: 'SAPP-5162',
      },
      PaneListItem: {
        reason: 'v7 graduates this to `@hidden @beta` on `sanity/structure`.',
        ticket: 'SAPP-5162',
      },
      PaneListItemDivider: {
        reason: 'v7 graduates this to `@hidden @beta` on `sanity/structure`.',
        ticket: 'SAPP-5162',
      },
      PaneMenuItem: {
        reason: 'v7 graduates this to `@hidden @beta` on `sanity/structure`.',
        ticket: 'SAPP-5162',
      },
      PaneMenuItemGroup: {
        reason: 'v7 graduates this to `@hidden @beta` on `sanity/structure`.',
        ticket: 'SAPP-5162',
      },
      PaneNode: {
        reason: 'v7 graduates this to `@hidden @beta` on `sanity/structure`.',
        ticket: 'SAPP-5162',
      },
      PaneNodeResolver: {
        reason: 'v7 graduates this to `@hidden @beta` on `sanity/structure`.',
        ticket: 'SAPP-5162',
      },
      RouterPaneSiblingContext: {
        reason: 'v7 graduates this to `@hidden @beta` on `sanity/structure`.',
        ticket: 'SAPP-5162',
      },
      SerializablePaneNode: {
        reason: 'v7 graduates this to `@hidden @beta` on `sanity/structure`.',
        ticket: 'SAPP-5162',
      },
      StructureBuilderOptions: {
        reason: 'v7 graduates this to `@hidden @beta` on `sanity/structure`.',
        ticket: 'SAPP-5162',
      },
      UnresolvedPaneNode: {
        reason: 'v7 graduates this to `@hidden @beta` on `sanity/structure`.',
        ticket: 'SAPP-5162',
      },
    },
  },
  publicOnInternalEntries: {},
  runtimeDuplicates: {},
  movedTypes: {},
  duplicates: {},
}
