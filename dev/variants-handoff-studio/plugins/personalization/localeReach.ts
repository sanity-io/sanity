// Locale reach (S-T2 R1, decided 10 Dec, delegated): the reader's language comes first. So a campaign version or a test
// arm written only in the source language does not reach a reader whose page has a version in their own locale. They
// get that locale version instead. This finds those gaps so Campaigns, Tests and Needs attention can warn. It warns
// and never blocks (the `localeCoverage` gate on the Releases side says the same thing).
import {type LaneEntry} from '../_mock-lake/releases/contract'

export interface LocaleGap {
  locale: string
  /** Page titles where readers in this locale miss the campaign or test. */
  pages: string[]
}

const isLocaleOnly = (e: LaneEntry) =>
  e.conditions.locale !== undefined && Object.keys(e.conditions).length === 1

/**
 * For the lanes `belongs` selects (one campaign value, or one test's arms): on every page they are on, the locales
 * that page is published in, minus the locales the campaign or test has its own version for.
 */
export function localeGaps(index: LaneEntry[], belongs: (e: LaneEntry) => boolean): LocaleGap[] {
  const own = index.filter(belongs)
  const pages = new Map<string, string>()
  for (const e of own) pages.set(e.group, e.title)
  const gaps = new Map<string, string[]>()
  for (const [group, title] of pages) {
    const pageLocales = new Set(
      index
        .filter((e) => e.group === group && isLocaleOnly(e) && e.hasPublished)
        .map((e) => e.conditions.locale),
    )
    const covered = new Set(
      own
        .filter((e) => e.group === group && e.conditions.locale !== undefined)
        .map((e) => e.conditions.locale),
    )
    for (const locale of pageLocales) {
      if (covered.has(locale)) continue
      gaps.set(locale, [...(gaps.get(locale) ?? []), title])
    }
  }
  return [...gaps.entries()]
    .map(([locale, titles]) => ({locale, pages: titles}))
    .toSorted((a, b) => a.locale.localeCompare(b.locale))
}

/** "de-DE and en-GB readers on 1 page" */
export function gapSentence(gaps: LocaleGap[]): string {
  const locales = gaps.map((g) => g.locale)
  const list =
    locales.length <= 1
      ? locales.join('')
      : `${locales.slice(0, -1).join(', ')} and ${locales.at(-1)}`
  const pages = new Set(gaps.flatMap((g) => g.pages)).size
  return `${list} readers on ${pages} page${pages === 1 ? '' : 's'}`
}
