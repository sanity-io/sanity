// L-T7 scan: what today's localization plugins left in a dataset, and how it maps onto locales. Pure (no React,
// no Studio imports), so it can be checked against a live dataset from a script.
//
// Shapes read (captures 02 and 03, docs/initiatives/variants-tooling/localisation/captures):
//  - @sanity/document-internationalization: one document per language (a `language` field), linked through
//    `translation.metadata` documents whose `translations[]` items are `{_key: language, value: {_ref}}`.
//  - sanity-plugin-internationalized-array: every language inside one field, an array of
//    `internationalizedArray*Value` items. v4 keeps the language in `_key`, v5 in `language`.

export interface MetadataDoc {
  _id: string
  translations?: {_key?: string; value?: {_ref?: string}}[]
}

export interface PluginScan {
  metadataDocs: number
  /** Documents reached through metadata links. */
  linkedDocuments: number
  /** Documents linked from more than one metadata document (capture 02): the migration must repair these. */
  doubleLinked: string[]
  /** Metadata links to documents that no longer exist. */
  danglingLinks: number
  /** Field-level arrays found, by plugin format version. */
  arrayFields: {v4: number; v5: number}
  /** Documents that hold at least one internationalized array. */
  arrayDocuments: number
  /** Every language code seen, with how many documents or fields use it. */
  languages: Map<string, number>
}

const ARRAY_VALUE = /^internationalizedArray.*Value$/

function walkArrays(value: unknown, onArray: (items: Record<string, unknown>[]) => void): void {
  if (Array.isArray(value)) {
    const items = value as Record<string, unknown>[]
    if (
      items.length > 0 &&
      items.every((item) => typeof item?._type === 'string' && ARRAY_VALUE.test(item._type))
    ) {
      onArray(items)
      return
    }
    for (const item of value) walkArrays(item, onArray)
    return
  }
  if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value))
      if (!key.startsWith('_')) walkArrays(child, onArray)
  }
}

export function scanPlugins(input: {
  metadata: MetadataDoc[]
  documents: Record<string, unknown>[]
}): PluginScan {
  const languages = new Map<string, number>()
  const count = (language: unknown) => {
    if (typeof language !== 'string' || language === '') return
    languages.set(language, (languages.get(language) ?? 0) + 1)
  }

  const existing = new Set(input.documents.map((d) => d._id as string))
  const linkedFrom = new Map<string, number>()
  let danglingLinks = 0
  for (const meta of input.metadata) {
    for (const link of meta.translations ?? []) {
      const ref = link.value?._ref
      if (!ref) continue
      if (!existing.has(ref)) danglingLinks++
      linkedFrom.set(ref, (linkedFrom.get(ref) ?? 0) + 1)
    }
  }
  for (const ref of linkedFrom.keys()) {
    const doc = input.documents.find((d) => d._id === ref)
    count(doc?.language)
  }

  const arrayFields = {v4: 0, v5: 0}
  let arrayDocuments = 0
  for (const doc of input.documents) {
    let found = false
    walkArrays(doc, (items) => {
      found = true
      const v5 = items.some((item) => typeof item.language === 'string')
      arrayFields[v5 ? 'v5' : 'v4']++
      for (const item of items) count(v5 ? item.language : item._key)
    })
    if (found) arrayDocuments++
  }

  return {
    metadataDocs: input.metadata.length,
    linkedDocuments: linkedFrom.size,
    doubleLinked: [...linkedFrom].filter(([, n]) => n > 1).map(([id]) => id),
    danglingLinks,
    arrayFields,
    arrayDocuments,
    languages,
  }
}

/**
 * Proposed language → locale map. A plugin language (`de`) maps to the oldest existing locale in that language
 * (`de-DE`), or to the source when it is the source language. Otherwise it needs a new locale.
 */
export function mapLanguages(
  languages: string[],
  locales: string[],
  source: string,
): {language: string; locale: string | null; source: boolean}[] {
  return languages.map((language) => {
    const [lang, region] = language.split('-')
    const exact = locales.find((l) => l.toLowerCase() === language.toLowerCase())
    if (exact) return {language, locale: exact, source: false}
    if (language === source || (!region && lang === source.split('-')[0])) {
      return {language, locale: source, source: true}
    }
    const sameLanguage = locales.find((l) => l.split('-')[0] === lang)
    return {language, locale: sameLanguage ?? null, source: false}
  })
}
