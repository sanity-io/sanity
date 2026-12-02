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
 *
 * On v7 no list exempts a type-only export: a type that has to stay where it is changes its
 * release tag instead. A listed name that no longer breaks its rule fails the test until it is
 * removed.
 */
export const EXPORT_RULES_ALLOW_LIST: ExportRulesAllowList = {
  internalOnPublicEntries: {
    sanity: {
      CollatedHit: {
        reason:
          '7 published npm packages import it from `sanity`, so it stays until its release tag is decided.',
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
      DocumentLayoutProps: {
        reason:
          'Third-party plugins on npm and a public studio import it from `sanity`, so it stays until its release tag is decided.',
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
      ListenQueryParams: {
        reason:
          'A public studio imports it from `sanity`, so it stays until its release tag is decided.',
        ticket: 'SAPP-5162',
      },
      MemberFieldProps: {
        reason:
          '2 published npm packages import it from `sanity`, so it stays until its release tag is decided.',
        ticket: 'SAPP-5162',
      },
      MutationEvent: {
        reason:
          'A third-party plugin on npm imports it from `sanity`, so it stays until its release tag is decided.',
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
      WorkspaceSummary: {
        reason:
          'A third-party plugin on npm imports it from `sanity`, so it stays until its release tag is decided.',
        ticket: 'SAPP-5162',
      },
    },
  },
  publicOnInternalEntries: {
    'sanity/cli': {
      StudioCliTooling: {
        reason:
          'Part of the public CLI configuration API, and `sanity/cli` is declared internal as a whole.',
        ticket: 'SAPP-5162',
      },
      defineCliConfig: {
        reason:
          'Part of the public CLI configuration API, and `sanity/cli` is declared internal as a whole.',
        ticket: 'SAPP-5162',
      },
      getStudioCliTooling: {
        reason:
          'Part of the public CLI configuration API, and `sanity/cli` is declared internal as a whole.',
        ticket: 'SAPP-5162',
      },
    },
  },
  runtimeDuplicates: {},
  duplicates: {},
}
