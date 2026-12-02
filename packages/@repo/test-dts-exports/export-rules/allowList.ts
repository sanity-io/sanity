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
  movedTypes: {
    'sanity/_dangerously_use_private_internals_that_do_not_follow_semver': {
      ConnectedStatus: {
        evidence:
          'None of the 754 packages on npm that depend on `sanity` imports it from a `sanity` entry, and GitHub code search outside sanity-io/sanity and sanity-io/plugins finds no such import (206 files read).',
      },
      ConnectingStatus: {
        evidence:
          'None of the 754 packages on npm that depend on `sanity` imports it from a `sanity` entry, and GitHub code search outside sanity-io/sanity and sanity-io/plugins finds no such import (24 files read).',
      },
      ErrorStatus: {
        evidence:
          'None of the 754 packages on npm that depend on `sanity` imports it from a `sanity` entry. The name is too common for a plain GitHub code search (over 9,000 files), and a search for files that also import from `sanity` finds no such import (6 files read).',
      },
      InsufficientPermissionsMessageProps: {
        evidence:
          'None of the 754 packages on npm that depend on `sanity` imports it from a `sanity` entry, and GitHub code search outside sanity-io/sanity and sanity-io/plugins finds no such import (14 files read).',
      },
      RetryingStatus: {
        evidence:
          'None of the 754 packages on npm that depend on `sanity` imports it from a `sanity` entry, and GitHub code search outside sanity-io/sanity and sanity-io/plugins finds no such import (15 files read).',
      },
      UpsellDialogViewedInfo: {
        evidence:
          'None of the 754 packages on npm that depend on `sanity` imports it from a `sanity` entry, and GitHub code search outside sanity-io/sanity and sanity-io/plugins finds no such import (26 files read).',
      },
    },
    'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy': {
      EventsStore: {
        evidence:
          'None of the 754 packages on npm that depend on `sanity` imports it from a `sanity` entry, and GitHub code search outside sanity-io/sanity and sanity-io/plugins finds no such import (173 files read).',
      },
      InterpolationProp: {
        evidence:
          'None of the 754 packages on npm that depend on `sanity` imports it from a `sanity` entry, and GitHub code search outside sanity-io/sanity and sanity-io/plugins finds no such import (20 files read).',
      },
      NavbarAction: {
        evidence:
          'None of the 754 packages on npm that depend on `sanity` imports it from a `sanity` entry, and GitHub code search outside sanity-io/sanity and sanity-io/plugins finds no such import (94 files read; one studio derives the type from `NavbarProps` instead).',
      },
      PresenceLocation: {
        evidence:
          'None of the 754 packages on npm that depend on `sanity` imports it from a `sanity` entry, and GitHub code search outside sanity-io/sanity and sanity-io/plugins finds no such import (61 files read).',
      },
      StudioDiagnostics: {
        evidence:
          'None of the 754 packages on npm that depend on `sanity` imports it from a `sanity` entry, and GitHub code search outside sanity-io/sanity and sanity-io/plugins finds no such import (26 files read).',
      },
    },
    'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure': {
      Builder: {
        evidence:
          'None of the 754 packages on npm that depend on `sanity` imports it from a `sanity` entry. The name is too common for a plain GitHub code search, and searches for it next to an import from `sanity/desk` or `sanity` find no such import (9 files read).',
      },
      ConfirmDeleteDialogProps: {
        evidence:
          'None of the 754 packages on npm that depend on `sanity` imports it from a `sanity` entry, and GitHub code search outside sanity-io/sanity and sanity-io/plugins finds no such import (28 files read).',
      },
      DocumentListPaneProps: {
        evidence:
          'None of the 754 packages on npm that depend on `sanity` imports it from a `sanity` entry, and GitHub code search outside sanity-io/sanity and sanity-io/plugins finds no such import (18 files read).',
      },
      DocumentPaneNode: {
        evidence:
          'No published package on npm imports it from a `sanity` entry, and GitHub code search finds no import outside sanity-io/sanity and sanity-io/plugins. One plugin in sanity-io/plugins imports it from `sanity/structure` in its source only, so its published files are unaffected.',
      },
      SortMenuItem: {
        evidence:
          'None of the 754 packages on npm that depend on `sanity` imports it from a `sanity` entry, and GitHub code search outside sanity-io/sanity and sanity-io/plugins finds no such import (113 files read).',
      },
      StructureToolContextValue: {
        evidence:
          'None of the 754 packages on npm that depend on `sanity` imports it from a `sanity` entry, and GitHub code search outside sanity-io/sanity and sanity-io/plugins finds no such import (32 files read).',
      },
      StructureToolFeatures: {
        evidence:
          'None of the 754 packages on npm that depend on `sanity` imports it from a `sanity` entry, and GitHub code search outside sanity-io/sanity and sanity-io/plugins finds no such import (22 files read).',
      },
      StructureToolPaneActionHandler: {
        evidence:
          'None of the 754 packages on npm that depend on `sanity` imports it from a `sanity` entry, and GitHub code search outside sanity-io/sanity and sanity-io/plugins finds no such import (31 files read).',
      },
      StructureToolProviderProps: {
        evidence:
          'None of the 754 packages on npm that depend on `sanity` imports it from a `sanity` entry, and GitHub code search outside sanity-io/sanity and sanity-io/plugins finds no such import (16 files read).',
      },
    },
  },
  duplicates: {},
}
