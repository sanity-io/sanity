// Release changes, stage 1 (Faheem, 11 Dec). The release detail's Changes tab: one row per member document with its
// count of changed fields, then that document's fields, base on the left and the release on the right, with
// word-level marks. Fields equal to the base fold into one line. Green is added, red is removed (D23).
import {Badge, Box, Button, Card, Flex, Grid, Stack, Text} from '@sanity/ui'
import {useState} from 'react'

import {
  baseOf,
  type FieldChange,
  type FieldValue,
  type MemberChange,
  releaseChanges,
  wordDiff,
} from '../_mock-lake/releases/changes'
import {
  isCampaign,
  type LaneEntry,
  type Release,
  type VariantDefinition,
  versionTitle,
} from '../_mock-lake/releases/contract'
import {campaignChangeSet} from '../personalization/campaignChangeSet'
import {ToolCard} from '../shell/ui'

const ADD = 'rgba(58, 181, 100, 0.35)'
const DEL = 'rgba(239, 68, 52, 0.28)'

const asText = (v: FieldValue | undefined) => (Array.isArray(v) ? v.join(' · ') : (v ?? ''))

function Side({change, side}: {change: FieldChange; side: 'base' | 'next'}) {
  const a = asText(change.base)
  const b = asText(change.next)
  const value = side === 'base' ? a : b
  if (!value)
    return (
      <Text size={1} muted>
        Empty
      </Text>
    )
  // A whole new or removed value reads plainly; a changed value gets word marks.
  const words = a && b ? wordDiff(a, b) : []
  // When no word is kept, the value was rewritten: mark it whole rather than word by word.
  const parts = words.some((p) => p.op === 'eq' && p.text.trim())
    ? words
    : [
        {
          text: value,
          op: a && b ? (side === 'base' ? ('del' as const) : ('ins' as const)) : ('eq' as const),
        },
      ]
  return (
    <Text size={1}>
      {parts
        .filter((p) => p.op === 'eq' || (side === 'base' ? p.op === 'del' : p.op === 'ins'))
        .map((p, i) =>
          p.op === 'eq' ? (
            <span key={i}>{p.text}</span>
          ) : p.op === 'del' ? (
            <del key={i} style={{background: DEL, textDecoration: 'line-through'}}>
              {p.text}
            </del>
          ) : (
            <ins key={i} style={{background: ADD, textDecoration: 'none'}}>
              {p.text}
            </ins>
          ),
        )}
    </Text>
  )
}

export function ChangesView(props: {
  release: Release
  index: LaneEntry[]
  definitions: VariantDefinition[]
}) {
  const {release, index, definitions} = props
  const diffs = releaseChanges(release, index)
  // A campaign's member list and summary come from Personalization's shared campaignChangeSet (Neelix, dd830d68fc):
  // its lanes in its order, each named by who it reaches. The field diffs stay here.
  const set = isCampaign(release) ? campaignChangeSet(release, index, definitions) : undefined
  const changes: (MemberChange & {reaches?: string})[] = set
    ? set.changes.flatMap((c) => {
        const d = diffs.find((x) => x.group === c.group && x.lane === c.lane)
        return d ? [{...d, reaches: c.reaches}] : []
      })
    : diffs
  const base = set?.base ?? baseOf(release)
  const [picked, setPicked] = useState<string>()
  const keyOf = (c: MemberChange) => `${c.group}::${c.lane}`
  const current = changes.find((c) => keyOf(c) === picked) ?? changes[0]
  const docTitle = (c: MemberChange) => c.entry?.title ?? c.group
  const laneTitle = (c: MemberChange & {reaches?: string}) =>
    c.reaches ??
    (c.entry ? versionTitle(c.entry, definitions) : c.lane === 'default' ? 'Default' : c.lane)
  const docs = new Set(changes.map((c) => c.group)).size
  const fields = changes.reduce((n, c) => n + c.changed.length, 0)

  if (!changes.length)
    return (
      <ToolCard padded>
        <Text size={1} muted>
          No members yet, so nothing changes.
        </Text>
      </ToolCard>
    )

  return (
    <ToolCard
      title={`Compared with: ${base}`}
      headerActions={
        <Text size={1} muted>
          {set ? set.summary : docs === 1 ? '1 document' : `${docs} documents`} ·{' '}
          {fields === 1 ? '1 field changes' : `${fields} fields change`}
        </Text>
      }
      footer="Stage 1 · values from the seed's book content; campaign, test and draft copy is mock copy. Split view (Compare versions) needs real documents, so it is not in this prototype."
    >
      <Flex direction={['column', 'column', 'row']}>
        <Card
          borderRight
          style={{flex: '0 0 300px', maxHeight: 560, overflowY: 'auto'}}
          aria-label="Members"
        >
          <Stack>
            {changes.map((c) => (
              <Button
                key={keyOf(c)}
                mode="bleed"
                radius={0}
                padding={3}
                selected={keyOf(c) === keyOf(current)}
                onClick={() => setPicked(keyOf(c))}
              >
                <Flex gap={2} align="center">
                  <Stack gap={2} flex={1}>
                    <Text size={1} weight="medium" textOverflow="ellipsis">
                      {docTitle(c)}
                    </Text>
                    <Text size={0} muted textOverflow="ellipsis">
                      {laneTitle(c)}
                    </Text>
                  </Stack>
                  <Badge tone={c.changed.length ? 'primary' : 'default'}>{c.changed.length}</Badge>
                </Flex>
              </Button>
            ))}
          </Stack>
        </Card>
        <Box flex={1} padding={4}>
          <Stack gap={3}>
            <Flex gap={2} align="center" wrap="wrap">
              <Text size={2} weight="semibold">
                {docTitle(current)}
              </Text>
              <Badge>{laneTitle(current)}</Badge>
              {current.newVersion && <Badge tone="caution">New version</Badge>}
            </Flex>
            {current.newVersion && (
              <Text size={1} muted>
                Not published yet: compared with what its readers get now, the published Default.
              </Text>
            )}
            {current.changed.map((f) => (
              <Card key={f.key} radius={2} border overflow="hidden">
                <Card borderBottom paddingX={3} paddingY={2} tone="transparent">
                  <Text size={0} muted weight="medium">
                    {f.title}
                  </Text>
                </Card>
                <Grid gridTemplateColumns={[1, 1, 2]}>
                  <Card padding={3} tone="critical" borderRight>
                    <Side change={f} side="base" />
                  </Card>
                  <Card padding={3} tone="positive">
                    <Side change={f} side="next" />
                  </Card>
                </Grid>
              </Card>
            ))}
            <Card radius={2} padding={3} border style={{borderStyle: 'dashed'}}>
              <Text size={1} muted>
                {current.changed.length === 0
                  ? `No field differs: all ${current.follows} fields follow ${base}.`
                  : `${current.follows === 1 ? '1 field follows' : `${current.follows} fields follow`} ${base}.`}
              </Text>
            </Card>
          </Stack>
        </Box>
      </Flex>
    </ToolCard>
  )
}
