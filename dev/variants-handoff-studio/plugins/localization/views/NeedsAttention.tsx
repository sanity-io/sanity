// Needs attention, on the Localization home (L-T1). The list itself is the shared shell component (S-T1,
// shell/attention.tsx); this file only builds Localization's items, as a pure function. "Out of date" waits on
// field-level sync (S-T3, 21 May) and is listed as coming.
import {type AttentionItem, AttentionList} from '../../shell/attention'

export type AttentionKind = 'locales' | 'translations' | 'drafts'

const KIND_WORDS: Record<AttentionKind, string> = {
  locales: 'Locales',
  translations: 'Missing',
  drafts: 'Drafts',
}

/** Builds the items from what the home already knows. Pure, so it can be checked without a studio. */
export function localizationAttention(input: {
  locales: string[]
  /** Locales past the plan limit (the newest are the ones over it). */
  overLimit: string[]
  documents: number
  /** Documents with a published or draft version, per locale. */
  translated: Map<string, number>
  /** Translations that exist only as drafts, per locale. */
  draftsOnly: Map<string, number>
  /**
   * Documents whose only version in a locale sits inside an audience, campaign or test set (L5): not coverage,
   * because a reader without that audience gets the fallback.
   */
  onlyInSets?: Map<string, number>
}): AttentionItem<AttentionKind>[] {
  const items: AttentionItem<AttentionKind>[] = []
  if (input.overLimit.length > 0) {
    const one = input.overLimit.length === 1
    items.push({
      id: 'over-limit',
      kind: 'locales',
      // Caution, not critical: readers are still served; only this tool hides the locale (shell tone definitions).
      tone: 'caution',
      title: `${input.overLimit.length} ${one ? 'locale is' : 'locales are'} over the plan limit`,
      why: `${input.overLimit.join(', ')} ${one ? 'is' : 'are'} hidden in this tool. The Locale add-on removes the limit.`,
      action: 'Open locales',
      view: 'locales',
    })
  }
  for (const locale of input.locales) {
    const missing = input.documents - (input.translated.get(locale) ?? 0)
    if (missing > 0) {
      items.push({
        id: `missing-${locale}`,
        kind: 'translations',
        tone: missing === input.documents ? 'caution' : 'primary',
        title: `${locale}: ${missing} of ${input.documents} documents have no translation`,
        why:
          missing === input.documents
            ? 'Readers in this locale get the fallback everywhere.'
            : 'Readers get the fallback for these documents.',
        action: 'See what readers get',
        view: 'preview',
        item: locale,
      })
    }
    const inSets = input.onlyInSets?.get(locale) ?? 0
    if (inSets > 0) {
      items.push({
        id: `sets-${locale}`,
        kind: 'translations',
        tone: 'caution',
        title: `${locale}: ${inSets} ${inSets === 1 ? 'document has' : 'documents have'} ${locale} only for one audience or test, or only during a campaign`,
        why: `Readers outside it get the fallback. A plain ${locale} version makes it coverage.`,
        action: 'See what readers get',
        view: 'preview',
        item: locale,
      })
    }
    const drafts = input.draftsOnly.get(locale) ?? 0
    if (drafts > 0) {
      items.push({
        id: `drafts-${locale}`,
        kind: 'drafts',
        tone: 'caution',
        title: `${locale}: ${drafts} ${drafts === 1 ? 'translation is' : 'translations are'} not published`,
        why: 'Readers do not see a draft. They get the fallback until it is published.',
        action: 'See what readers get',
        view: 'preview',
        item: locale,
      })
    }
  }
  return items
}

export function NeedsAttention({
  items,
  sync,
}: {
  items: AttentionItem<AttentionKind>[]
  sync: boolean
}) {
  return (
    <AttentionList
      items={items}
      kindWords={KIND_WORDS}
      limit={5}
      heading="Needs attention"
      footer={
        sync ? 'Coming: “Out of date” items here when field-level sync lands (21 May).' : undefined
      }
    />
  )
}
