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
    sanity: {
      DocumentLayoutProps: {
        reason:
          'Third-party plugins on npm and a public studio import it from `sanity`, so it stays until its release tag is decided.',
        ticket: 'SAPP-5162',
      },
      ListenQueryParams: {
        reason:
          'A public studio imports it from `sanity`, so it stays until its release tag is decided.',
        ticket: 'SAPP-5162',
      },
      MutationEvent: {
        reason:
          'A third-party plugin on npm imports it from `sanity`, so it stays until its release tag is decided.',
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
    'sanity/_singletons': {
      RouterContext: {
        reason: 'Graduated from @internal on v6 to @beta on v7, and this entry keeps exporting it.',
      },
    },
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
    'sanity/_unstable-embedded': {
      FormInput: {
        reason: 'Graduated from @internal on v6 to @beta on v7, and this entry keeps exporting it.',
      },
    },
  },
  runtimeDuplicates: {},
  movedTypes: {},
  duplicates: {},
}
