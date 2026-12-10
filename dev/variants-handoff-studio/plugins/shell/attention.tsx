// S-T1 · Needs attention, shared by every tool on the shell (drafted by the Personalisation agent, reviewed by the
// Localisation agent). Both homes (Personalization P-T4, Localization L-T1) list "what needs a person now" in one
// shape, so it lives here once. A tool builds its own items with a pure function and names its own kinds; the shell
// only orders and draws them, and each item opens the view in the same tool where it is fixed.
import {Badge, Box, Button, Card, Flex, Stack, Text} from '@sanity/ui'
import {type ReactNode, useState} from 'react'
import {useRouter} from 'sanity/router'

export type AttentionTone = 'critical' | 'caution' | 'primary'

export interface AttentionItem<Kind extends string = string> {
  /** Stable across renders: used as the key and as `data-attention-item`. */
  id: string
  kind: Kind
  /** critical: readers get the wrong thing now · caution: will, soon · primary: a backlog, not an alarm. */
  tone: AttentionTone
  title: string
  /** One sentence: why this is listed, in the reader's terms. */
  why: string
  /** The button: what the person does next. */
  action: string
  /** The view in this tool where the item is fixed (`router.navigate({view})`). */
  view: string
  /** Optional: the one thing in that view to open on, e.g. a locale or a test (`/:view/:item`). */
  item?: string
}

const TONE_ORDER: Record<AttentionTone, number> = {critical: 0, caution: 1, primary: 2}

/** Most urgent first; within a tone, the tool's own order is kept. */
export function sortAttention<Kind extends string>(
  items: AttentionItem<Kind>[],
): AttentionItem<Kind>[] {
  return items.toSorted((a, b) => TONE_ORDER[a.tone] - TONE_ORDER[b.tone])
}

export function AttentionList<Kind extends string>(props: {
  items: AttentionItem<Kind>[]
  /** The badge word for each kind, e.g. `{tests: 'Tests'}`. */
  kindWords: Record<Kind, string>
  /** Show at most this many at first; a "Show all N" button opens the rest. */
  limit?: number
  /** A heading above the list, when the list is a section of a larger home. */
  heading?: string
  /** A line under the list, e.g. what kinds of item are coming. */
  footer?: ReactNode
}) {
  const {items, kindWords, limit, heading, footer} = props
  const router = useRouter()
  const [expanded, setExpanded] = useState(false)
  const sorted = sortAttention(items)
  const shown = limit === undefined || expanded ? sorted : sorted.slice(0, limit)
  const hidden = sorted.length - shown.length
  // A hidden item nobody can open is worse than a long list: past the limit, the list can always be shown whole.
  const canCollapse = expanded && limit !== undefined && sorted.length > limit

  return (
    <Stack gap={2}>
      {heading && (
        <Text size={1} weight="semibold">
          {heading}
        </Text>
      )}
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
                    {kindWords[item.kind]}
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
                  onClick={() =>
                    router.navigate(
                      item.item ? {view: item.view, item: item.item} : {view: item.view},
                    )
                  }
                />
              </Flex>
            </Card>
          ))}
        </Stack>
      </Card>
      {(hidden > 0 || canCollapse) && (
        <Flex>
          <Button
            mode="bleed"
            fontSize={1}
            padding={2}
            text={hidden > 0 ? `Show all ${sorted.length}` : 'Show fewer'}
            onClick={() => setExpanded(hidden > 0)}
            data-attention-toggle
          />
        </Flex>
      )}
      {footer && (
        <Text muted size={1}>
          {footer}
        </Text>
      )}
    </Stack>
  )
}
