// R-T2 · New release: pick a kind, a window and which content (by dimension values, with a live count). The kind sets
// the behaviour. A test is a release of kind experiment: its arms are the variants on the chosen `experiment` values.
import {Button, Card, Checkbox, Flex, Stack, Text, TextInput} from '@sanity/ui'
import {useMemo, useState} from 'react'
import {useRouter} from 'sanity/router'

import {
  criteriaMembers,
  KIND_BEHAVIOUR,
  KIND_WORDS,
  canOpenAnother,
  openCount,
  PLAN_LIMITS,
  PICKER_KINDS,
  type ReleaseKind,
} from '../_mock-lake/releases/contract'
import {type Workspace} from '../_mock-lake/releases/fixtures'
import {dispatch} from '../_mock-lake/releases/mockLake'
import {PickerMenu, ToolCard, ToolPage} from '../shell/ui'
import {PlanCard, PrototypeClock} from './parts'
import {useReleases} from './useReleases'

export function NewReleaseView({workspace}: {workspace: Workspace}) {
  const {now, index, definitions, releases} = useReleases(workspace)
  const limits = PLAN_LIMITS[workspace]
  const kinds = limits.kinds ?? PICKER_KINDS
  const router = useRouter()
  const [picked, setKind] = useState<ReleaseKind>(PLAN_LIMITS[workspace].kinds?.[0] ?? 'campaign')
  // Recurring is a Campaign option, not a kind of its own (Faheem, 11 Dec).
  const [yearly, setYearly] = useState(false)
  const kind: ReleaseKind = picked === 'campaign' && yearly ? 'recurring' : picked
  const [title, setTitle] = useState('')
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')
  const [dimension, setDimension] = useState('locale')
  const [value, setValue] = useState('')
  const [error, setError] = useState<string>()

  const dimensions = useMemo(() => {
    const map = new Map<string, Set<string>>()
    // FUSE B: hidden definitions (a campaign's own) are never offered as content to pick.
    for (const d of definitions.filter((x) => !x.hidden))
      map.set(d.dimension, (map.get(d.dimension) ?? new Set()).add(d.value))
    return map
  }, [definitions])
  // FUSE B: a campaign picks no content by criteria. Its lanes are keyed by its slug and added from documents.
  const isFlip = KIND_BEHAVIOUR[kind] === 'flip'
  const slug = (title || KIND_WORDS[kind].label)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  const criteria = value && !isFlip ? {dimension: {[dimension]: value}} : undefined
  const count = criteriaMembers(criteria, index).length
  const needsEnd = kind === 'campaign' || kind === 'experiment'
  const arms =
    kind === 'experiment' && value
      ? definitions
          .filter((d) => d.dimension === 'experiment' && d.value === value)
          .map((d) => d.id)
      : []

  const create = () => {
    const releaseId = `r${Date.now().toString(36)}`
    const e = dispatch(workspace, {
      type: 'sanity.action.release.create',
      releaseId,
      criteria,
      metadata: {
        title: title || KIND_WORDS[kind].label,
        releaseKind: kind,
        behaviour: KIND_BEHAVIOUR[kind],
        owner: {kind: 'user', id: 'me', name: 'Me'},
        intendedStartAt: start ? new Date(start).toISOString() : undefined,
        intendedEndAt: end ? new Date(end).toISOString() : undefined,
        recurrence: kind === 'recurring' ? {every: 'year'} : undefined,
        slug: isFlip ? slug : undefined,
        experiment:
          kind === 'experiment'
            ? {provider: 'vercel-flags', testKey: value, arms, winnerRule: 'manual'}
            : undefined,
        gates: [
          {kind: 'validation', required: true},
          ...(KIND_BEHAVIOUR[kind] === 'flip' || kind === 'experiment'
            ? [{kind: 'publishedVariant' as const, required: true}]
            : []),
        ],
      },
    })
    if (e) return setError(e.code === 'windowInvalid' ? e.hint : e.code)
    router.navigate({view: 'detail', item: releaseId})
  }

  return (
    <ToolPage
      before={
        <Flex>
          <Button
            mode="bleed"
            fontSize={1}
            padding={2}
            text="← All releases"
            onClick={() => router.navigate({view: 'overview'})}
          />
        </Flex>
      }
      title="New release"
      subtitle="Pick a kind, a window and which content. The kind sets what happens at the start and the end."
      actions={
        <Button
          tone="primary"
          text="Create release"
          onClick={create}
          disabled={!canOpenAnother(releases, limits)}
        />
      }
      note="R-T2 · mock data from the releases mock"
    >
      {limits.openReleases !== undefined && (
        <PlanCard
          open={openCount(releases)}
          limit={limits.openReleases}
          full={!canOpenAnother(releases, limits)}
        />
      )}
      <ToolCard title="Release" padded>
        <Stack gap={5} style={{maxWidth: 640}}>
          <Stack gap={2}>
            <Text size={1} weight="medium">
              Kind
            </Text>
            {kinds.map((k) => (
              <Card
                key={k}
                as="button"
                padding={3}
                radius={2}
                border
                tone={k === picked ? 'primary' : 'default'}
                onClick={() => setKind(k)}
                style={{textAlign: 'left', cursor: 'pointer'}}
              >
                <Stack gap={2}>
                  <Text weight="medium">{KIND_WORDS[k].label}</Text>
                  <Text size={1} muted>
                    {KIND_WORDS[k].help}
                  </Text>
                </Stack>
              </Card>
            ))}
            {picked === 'campaign' && (
              <Flex as="label" align="center" gap={2} style={{cursor: 'pointer'}}>
                <Checkbox checked={yearly} onChange={(e) => setYearly(e.currentTarget.checked)} />
                <Text size={1}>Repeats every year</Text>
              </Flex>
            )}
          </Stack>
          <Stack gap={2}>
            <Text size={1} weight="medium">
              Title
            </Text>
            <TextInput
              value={title}
              onChange={(e) => setTitle(e.currentTarget.value)}
              placeholder={KIND_WORDS[kind].label}
            />
          </Stack>
          <Flex gap={3}>
            <Stack gap={2} flex={1}>
              <Text size={1} weight="medium">
                Start
              </Text>
              <TextInput
                type="datetime-local"
                value={start}
                onChange={(e) => setStart(e.currentTarget.value)}
              />
            </Stack>
            <Stack gap={2} flex={1}>
              <Text size={1} weight="medium">
                End {needsEnd ? '(needed to schedule)' : '(optional)'}
              </Text>
              <TextInput
                type="datetime-local"
                value={end}
                onChange={(e) => setEnd(e.currentTarget.value)}
              />
            </Stack>
          </Flex>
          <Stack gap={4}>
            <Text size={1} weight="medium">
              Which content
            </Text>
            {isFlip ? (
              <Text size={1} muted>
                A campaign has its own versions, keyed by its slug ({slug || 'from the title'}). Add
                them from a document once the campaign exists.
              </Text>
            ) : null}
            {!isFlip && (
              <Flex gap={3}>
                <PickerMenu
                  id="new-release-dimension"
                  label="Dimension"
                  value={dimension}
                  options={[...dimensions.keys()].map((d) => ({value: d, title: d}))}
                  onChange={(d) => {
                    setDimension(d)
                    setValue('')
                  }}
                />
                <PickerMenu
                  id="new-release-value"
                  label="Value"
                  value={value}
                  emptyLabel="Choose a value…"
                  options={[...(dimensions.get(dimension) ?? [])].map((v) => ({
                    value: v,
                    title: v,
                  }))}
                  onChange={setValue}
                />
              </Flex>
            )}
            {!isFlip && (
              <Text size={1} muted>
                {value
                  ? `${count} versions match now. The list is fixed when you schedule.`
                  : 'Every version with this value joins the release.'}
                {kind === 'experiment' && value
                  ? ` Arms: ${arms.length}. Default is the control.`
                  : ''}
              </Text>
            )}
          </Stack>
          {error && (
            <Card padding={3} radius={2} tone="critical" border>
              <Text size={1}>{error}</Text>
            </Card>
          )}
        </Stack>
      </ToolCard>
      <PrototypeClock workspace={workspace} now={now} />
    </ToolPage>
  )
}
