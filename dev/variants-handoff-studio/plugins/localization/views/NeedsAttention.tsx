// Needs attention, on the Localization home (L-T1). Same item shape as Personalization's home (P-T4):
// {kind, tone, title, why, action, view}, so the two can move into shell/ as one shared component (S-T1, Neelix
// drafts, Kim reviews). Items come from the coverage data the home already reads; "Out of date" waits on
// field-level sync (S-T3, 21 May) and is listed as coming.
import {Badge, Box, Button, Card, Flex, Stack, Text} from '@sanity/ui'
import {useRouter} from 'sanity/router'

export type AttentionKind = 'locales' | 'translations' | 'drafts'
export type AttentionTone = 'critical' | 'caution' | 'primary'

export interface AttentionItem {
  id: string
  kind: AttentionKind
  tone: AttentionTone
  title: string
  why: string
  action: string
  /** The view in this tool where the item is fixed. */
  view: string
}

const KIND_WORDS: Record<AttentionKind, string> = {
  locales: 'Locales',
  translations: 'Missing',
  drafts: 'Drafts',
}
const TONE_ORDER: Record<AttentionTone, number> = {critical: 0, caution: 1, primary: 2}

/** Builds the items from what the home already knows. Pure, so it can be checked without a studio. */
export function localizationAttention(input: {
  locales: string[]
  /** Locales past the plan limit (newest first are cut). */
  overLimit: string[]
  documents: number
  /** Documents with a published or draft version, per locale. */
  translated: Map<string, number>
  /** Translations that exist only as drafts, per locale. */
  draftsOnly: Map<string, number>
}): AttentionItem[] {
  const items: AttentionItem[] = []
  if (input.overLimit.length > 0) {
    items.push({
      id: 'over-limit',
      kind: 'locales',
      tone: 'critical',
      title: `${input.overLimit.length} ${input.overLimit.length === 1 ? 'locale is' : 'locales are'} over the plan limit`,
      why: `${input.overLimit.join(', ')} ${input.overLimit.length === 1 ? 'is' : 'are'} hidden in this tool. The Locale add-on removes the limit.`,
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
      })
    }
  }
  return items.toSorted((a, b) => TONE_ORDER[a.tone] - TONE_ORDER[b.tone])
}

export function NeedsAttention({items, limit = 5}: {items: AttentionItem[]; limit?: number}) {
  const router = useRouter()
  const shown = items.slice(0, limit)
  return (
    <Stack gap={2}>
      <Text size={1} weight="semibold">
        Needs attention
      </Text>
      <Card radius={2} border>
        <Stack>
          {shown.length === 0 && (
            <Box padding={3}>
              <Text muted size={1}>
                Nothing needs attention.
              </Text>
            </Box>
          )}
          {shown.map((item, i) => (
            <Card key={item.id} borderTop={i > 0} padding={3} data-attention-item={item.id}>
              <Flex gap={3} align="center">
                <Box style={{width: 88, flexShrink: 0}}>
                  <Badge tone={item.tone === 'primary' ? 'default' : item.tone}>
                    {KIND_WORDS[item.kind]}
                  </Badge>
                </Box>
                <Stack flex={1} gap={2}>
                  <Text size={1} weight="medium">
                    {item.title}
                  </Text>
                  <Text muted size={1}>
                    {item.why}
                  </Text>
                </Stack>
                <Button
                  mode="ghost"
                  fontSize={1}
                  padding={2}
                  text={item.action}
                  onClick={() => router.navigate({view: item.view})}
                />
              </Flex>
            </Card>
          ))}
        </Stack>
      </Card>
      <Text muted size={1}>
        {items.length > shown.length ? `${items.length - shown.length} more. ` : ''}
        Coming: “Out of date” when field-level sync lands (21 May).
      </Text>
    </Stack>
  )
}
