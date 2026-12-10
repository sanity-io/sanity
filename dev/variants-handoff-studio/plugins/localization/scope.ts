// Which documents a locale applies to: the S1 type default from scoped-coverage/EXPLORATION.md (the Open Beta minimum).
// Adopted for the overnight build (11 Dec), review in the morning. Alternatives noted in the log: S2 query rules and S4
// waivers come later; a per-definition rule (German only where "DE" in markets) narrows this default, never widens it.
//
// Coverage = covered ÷ in scope. Out-of-scope documents are never gaps, and each one says why it is out.
// Stage label: proposed (new). Studio has no per-type variant setting today (`variants: {enabled}` only).

/** The source language of the base documents (plan.ts SOURCE_LOCALE is en-US; plugin copies store the short form). */
const SOURCE_LANGUAGE = 'en'

export interface LocaleScope {
  /** Types whose documents take locales. Everything else is out of scope. */
  types: string[]
  /** Why a type is out of scope, in the editor's words. Types not listed get the generic reason. */
  reasons: Record<string, string>
  /** Review fixtures and plugin bookkeeping: not content, so neither in nor out of scope. */
  notContent: string[]
  /**
   * A field that names a document's language (the document-internationalization plugin's `language`). A document whose
   * language is not the source is a translation made by the plugin, not a source, so it is out of scope here.
   */
  languageField?: string
}

/** The Nordic Books default for the tooling studio. */
export const LOCALE_SCOPE: LocaleScope = {
  types: ['book', 'series'],
  reasons: {
    author: 'Authors: names and short bios stay in the source language.',
    publisher: 'Publishers: company facts, the same in every language.',
    place: 'Places: place names stay as written.',
  },
  notContent: [
    'e9Case',
    'e9Set',
    'bookFieldLevel',
    'fieldMarksTest',
    'bookLive',
    'practiceDoc',
    'translation.metadata',
  ],
  languageField: 'language',
}

export type ScopeVerdict =
  | {in: true}
  | {in: false; reason: string; layer: 'type' | 'plugin copy'; language?: string}
  /** Not content: left out of every count. */
  | null

export function scopeOf(
  doc: {_type: string; language?: unknown},
  scope: LocaleScope = LOCALE_SCOPE,
): ScopeVerdict {
  if (scope.notContent.includes(doc._type)) return null
  const language = scope.languageField ? doc.language : undefined
  if (typeof language === 'string' && language && language !== SOURCE_LANGUAGE) {
    return {
      in: false,
      layer: 'plugin copy',
      // One reason for every plugin copy, so they group in one row; the languages are listed by the caller.
      reason:
        'Translations made by the translation plugin, not sources. Move off the plugins turns them into locale versions.',
      language,
    }
  }
  if (scope.types.includes(doc._type)) return {in: true}
  return {
    in: false,
    layer: 'type',
    reason: scope.reasons[doc._type] ?? 'This type is not set up for locales (type default).',
  }
}
