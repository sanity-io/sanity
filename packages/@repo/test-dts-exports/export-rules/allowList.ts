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
      CollatedHit: {
        reason:
          '7 published npm packages import it from `sanity`, so it stays until its release tag is decided.',
        ticket: 'SAPP-5162',
      },
      defineDocumentFieldAction: {
        reason: 'v7 graduates this to `@hidden @beta` on `sanity`.',
        ticket: 'SAPP-5162',
      },
      Diff: {
        reason:
          '2 published npm packages import it from `sanity`, so it stays until its release tag is decided.',
        ticket: 'SAPP-5162',
      },
      DiffProps: {
        reason:
          '7 published npm packages import it from `sanity`, so it stays until its release tag is decided.',
        ticket: 'SAPP-5162',
      },
      DocumentFormNode: {
        reason:
          'A Sanity-owned repository outside sanity-io/sanity and sanity-io/plugins imports it from `sanity`, so it stays until its release tag is decided.',
        ticket: 'SAPP-5162',
      },
      DocumentPresence: {
        reason:
          '8 published npm packages import it from `sanity`, so it stays until its release tag is decided.',
        ticket: 'SAPP-5162',
      },
      FormCallbacksValue: {
        reason:
          '2 published npm packages import it from `sanity`, so it stays until its release tag is decided.',
        ticket: 'SAPP-5162',
      },
      Id: {
        reason:
          '1 published npm package imports it from `sanity`, so it stays until its release tag is decided.',
        ticket: 'SAPP-5162',
      },
      isDev: {
        reason: 'v7 graduates this to `@hidden @beta` on `sanity`.',
        ticket: 'SAPP-5175',
      },
      isProd: {
        reason: 'v7 graduates this to `@hidden @beta` on `sanity`.',
        ticket: 'SAPP-5175',
      },
      MemberFieldProps: {
        reason:
          '2 published npm packages import it from `sanity`, so it stays until its release tag is decided.',
        ticket: 'SAPP-5162',
      },
      ObjectDiff: {
        reason:
          '8 published npm packages import it from `sanity`, so it stays until its release tag is decided.',
        ticket: 'SAPP-5162',
      },
      pathToString: {
        reason:
          '21 published npm packages import it from `sanity`, first-party plugins among them, and plugins need it before sign-in, so it stays until its release tag is decided.',
        ticket: 'SAPP-5162',
      },
      ProjectOrganizationData: {
        reason: 'v7 graduates this to `@hidden @beta` on `sanity`.',
        ticket: 'SAPP-5162',
      },
      stringToPath: {
        reason:
          '6 published npm packages import it from `sanity`, first-party plugins and a CLI migration template among them, and plugins need it before sign-in, so it stays until its release tag is decided.',
        ticket: 'SAPP-5162',
      },
      StudioManifest: {
        reason:
          '2 published npm packages import it from `sanity`, so it stays until its release tag is decided.',
        ticket: 'SAPP-5162',
      },
      SystemVariant: {
        reason: 'v7 graduates this to `@hidden @beta` on `sanity`.',
        ticket: 'SAPP-5162',
      },
    },
    'sanity/structure': {
      IncomingReferencesOptions: {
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
