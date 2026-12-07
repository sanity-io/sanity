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
 * On v6 the release tag and duplicate rules skip type-only exports, so none of them is listed
 * here. A listed name that no longer breaks its rule fails the test until it is removed.
 */
export const EXPORT_RULES_ALLOW_LIST: ExportRulesAllowList = {
  internalOnPublicEntries: {
    sanity: {
      defineDocumentFieldAction: {
        reason: 'v7 graduates this to `@hidden @beta` on `sanity`.',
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
    },
  },
  publicOnInternalEntries: {},
  runtimeDuplicates: {},
  duplicates: {
    sanity: {
      defineLocale: {
        reason:
          'v7 keeps it on `sanity` as well as `sanity/i18n`: the published locale packages import it from `sanity` and support every major from v3.',
        ticket: 'SAPP-5191',
      },
      removeUndefinedLocaleResources: {
        reason:
          'v7 keeps it on `sanity` as well as `sanity/i18n`: the published locale packages import it from `sanity` and support every major from v3.',
        ticket: 'SAPP-5191',
      },
    },
  },
}
