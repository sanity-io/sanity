// R-T2 · The release object, R-T6 · Can it go?, R-T7 · Beyond the Studio UI. One release: the sentence, the window, what
// you can do now (the state machine's edges), the checks, the members with their language reach, the API surfaces,
// and the log. Opened as /releases-new/detail/<id>.
import {Badge, Box, Button, Card, Flex, Stack, Tab, TabList, Text} from '@sanity/ui'
import {Code} from '@sanity/ui/code'
import {useState} from 'react'
import {useRouter} from 'sanity/router'

import {
  campaignKey,
  campaignOf,
  evaluateGates,
  GATE_WORDS,
  GRADIENT_STATE,
  isCampaign,
  joinedAfterSchedule,
  KIND_WORDS,
  plainSentence,
  type ReleaseAction,
  type ReleaseError,
  type ReleaseState,
  resolveMembers,
  scheduleOf,
  versionTitle,
  testEndDate,
  transitionsFor,
  windowOf,
} from '../_mock-lake/releases/contract'
import {type Workspace} from '../_mock-lake/releases/fixtures'
import {dispatch} from '../_mock-lake/releases/mockLake'
import {surfacesFor} from '../_mock-lake/releases/surfaces'
import {useOpenInTool, useToolItem} from '../shell/ToolShell'
import {
  type Column,
  DocumentCell,
  ToneText,
  ToolCard,
  ToolPage,
  ToolTable,
  TwoLine,
} from '../shell/ui'
import {ChangesView} from './ChangesView'
import {DefinitionSet, PrototypeClock, StateBadge, StatusLabel} from './parts'
import {formatDate, formatTime, useReleases} from './useReleases'

// The window line says where the release is in its window, in the words the badge uses.
const WINDOW_WORD: Record<ReleaseState, string> = {
  planning: 'intended, not scheduled',
  armed: 'scheduled',
  live: 'live now',
  ended: 'ended',
  settling: 'ended',
  settled: 'ended',
  archived: 'ended',
}

// Today's Studio has no live or ended state: at the start a release publishes, and nothing happens at an end.
const NO_STATE_TODAY: Partial<Record<ReleaseState, string>> = {
  live: 'published (no live state yet)',
  ended: 'published (no end yet)',
}

const RESULT_TONE = {pass: 'positive', warns: 'caution', blocks: 'critical'} as const
const RESULT_WORD = {pass: 'Pass', warns: 'Warns', blocks: 'Blocks'} as const

const GATE_COLUMNS: Column[] = [
  {key: 'check', title: 'Check'},
  {key: 'kind', title: 'Kind', width: 140},
  {key: 'result', title: 'Result', width: 110, align: 'end'},
]
const MEMBER_COLUMNS: Column[] = [
  {key: 'document', title: 'Document'},
  {key: 'version', title: 'Version', width: 280},
  {key: 'status', title: 'Status', width: 130},
  {key: 'stage', title: 'Stage', width: 130},
]

/** Archive is tertiary, a reversible move is ghost, a move that can't be undone is the filled primary (Figma 41:2). */
const modeFor = (action: string, reversible: boolean) =>
  action.endsWith('.archive') || action.endsWith('.unarchive')
    ? ({mode: 'bleed', tone: 'default'} as const)
    : reversible
      ? ({mode: 'ghost', tone: 'default'} as const)
      : ({mode: 'default', tone: 'primary'} as const)

function errorSentence(e: ReleaseError): string {
  switch (e.code) {
    case 'gatesBlock':
      return `Can't schedule yet: ${e.failing.map((g) => GATE_WORDS[g.kind].toLowerCase()).join('; ')}.`
    case 'notAllowed':
    case 'windowInvalid':
    case 'armsLocked':
    case 'membershipFrozen':
    case 'kindLocked':
    case 'legacyRelease':
    case 'openLimit':
    case 'kindNotInPlan':
    case 'notInCampaign':
      return `Not possible: ${e.hint}.`
    case 'doubleLive':
      return e.hint
        ? `Not possible: another campaign on ${e.group} has the same priority; ${e.hint}.`
        : `Not possible: another release is already scheduled or live on ${e.group}.`
    default:
      return `Not possible (${e.code}).`
  }
}

type DetailTab = 'summary' | 'changes' | 'activity'
const TABS: [DetailTab, string][] = [
  ['summary', 'Summary'],
  ['changes', 'Changes'],
  ['activity', 'Activity'],
]

export function ReleaseDetailView({workspace}: {workspace: Workspace}) {
  const {releases, now, index, definitions} = useReleases(workspace)
  const id = useToolItem()
  const router = useRouter()
  const openInTool = useOpenInTool()
  const [error, setError] = useState<string>()
  const [showApi, setShowApi] = useState(false)
  // Release changes (11 Dec): Changes is the default tab when the release has members. A pick holds per release.
  const [picked, setPicked] = useState<{release: string; tab: DetailTab}>()
  const release = releases.find((r) => r._id === `_.releases.${id}` || r._id === id) ?? releases[0]
  if (!release)
    return (
      <ToolPage title="Release">
        <Text muted>No releases.</Text>
      </ToolPage>
    )

  const rid = release._id.replace('_.releases.', '')
  const w = windowOf(release)
  const gates = evaluateGates(release, index)
  const members = resolveMembers(release, index)
  const joined = joinedAfterSchedule(release, index)
  const end = testEndDate(release)
  // Multi-variant (MV): a version is a set of definitions. Read the set from the index; never split the lane key.
  const entryOf = (m: {group: string; lane: string}) =>
    index.find((x) => x.group === m.group && x.lane === m.lane)
  const titleOf = (m: {group: string; lane: string}) => {
    const e = entryOf(m)
    // FUSE B: a campaign lane with no other definition is the campaign's own Default copy.
    if (e && campaignOf(e) !== undefined && versionTitle(e, definitions) === 'Default')
      return 'Default copy, in this campaign'
    if (!e || m.lane === 'default') return m.lane === 'default' ? 'Default draft' : m.lane
    return versionTitle(e, definitions)
  }
  const docTitle = (group: string) => index.find((e) => e.group === group)?.title ?? group
  const coverage = gates.find((g) => g.kind === 'localeCoverage')
  const tab: DetailTab =
    picked?.release === rid ? picked.tab : members.length ? 'changes' : 'summary'

  const run = (action: ReleaseAction) => {
    const e = dispatch(workspace, action)
    setError(e ? errorSentence(e) : undefined)
  }
  const actionFor = (type: string): ReleaseAction | undefined => {
    switch (type) {
      case 'sanity.action.release.pickWinner':
        return undefined // needs an arm: shown as its own buttons
      case 'sanity.action.release.runAgain':
        return undefined // needs a window: not in this prototype yet
      default:
        return {type, releaseId: rid} as ReleaseAction
    }
  }
  const userEdges = transitionsFor(release).filter((t) => t.who === 'owner')

  const surfaces = surfacesFor(release)
  const actions = (
    <>
      {userEdges.map((t) => {
        const action = actionFor(t.action)
        return action ? (
          <Button
            key={t.action}
            text={t.label}
            {...modeFor(t.action, t.reversible)}
            onClick={() => run(action)}
          />
        ) : null
      })}
      {release.state === 'ended' &&
        release.metadata.experiment &&
        ['default', ...release.metadata.experiment.arms].map((arm) => (
          <Button
            key={arm}
            text={`Pick ${arm === 'default' ? 'Default' : versionTitle({definitions: [arm]}, definitions)}`}
            tone="primary"
            onClick={() => run({type: 'sanity.action.release.pickWinner', releaseId: rid, arm})}
          />
        ))}
    </>
  )
  const nothingToDo =
    !userEdges.length && !(release.state === 'ended' && release.metadata.experiment)

  return (
    <ToolPage
      before={
        <Box>
          <Button
            mode="bleed"
            fontSize={1}
            padding={2}
            text="← All releases"
            onClick={() => router.navigate({view: 'overview'})}
          />
        </Box>
      }
      title={release.metadata.title}
      badges={
        <>
          <StateBadge state={release.state} />
          <Badge>
            {release.model === 'legacy'
              ? 'Today’s model'
              : KIND_WORDS[release.metadata.releaseKind].label}
          </Badge>
        </>
      }
      subtitle={plainSentence(release, index, definitions)}
      actions={nothingToDo ? undefined : actions}
      note={`R-T2 · R-T6 · R-T7 · mock data from the releases mock · ${
        release.metadata.behaviour === 'flip'
          ? 'no Pause: to pause a campaign, end it now and run it again later · '
          : ''
      }moves that can't be undone are filled buttons`}
    >
      {error && (
        <Card padding={3} radius={3} tone="critical" border>
          <Text size={1}>{error}</Text>
        </Card>
      )}

      <TabList gap={1}>
        {TABS.map(([key, label]) => (
          <Tab
            key={key}
            id={`release-tab-${key}`}
            aria-controls={`release-panel-${key}`}
            label={key === 'changes' && members.length ? `${label} (${members.length})` : label}
            selected={tab === key}
            onClick={() => setPicked({release: rid, tab: key})}
          />
        ))}
      </TabList>

      {tab === 'changes' && (
        <Box id="release-panel-changes" aria-labelledby="release-tab-changes">
          <ChangesView release={release} index={index} definitions={definitions} />
        </Box>
      )}

      {tab === 'summary' && (
        <Stack id="release-panel-summary" aria-labelledby="release-tab-summary" gap={5}>
          <ToolCard
            footer={
              nothingToDo
                ? `Nothing to do now.${release.state === 'armed' ? ' The server starts it at the start time.' : ''}`
                : undefined
            }
          >
            <Flex gap={5} padding={4} wrap="wrap" align="flex-start">
              <TwoLine title="Owner" subtitle={release.metadata.owner.name} />
              <TwoLine
                title="Window"
                subtitle={`${formatDate(w.start)} – ${formatDate(w.end)} · ${WINDOW_WORD[release.state]}`}
              />
              <TwoLine
                title="In today’s Studio"
                subtitle={GRADIENT_STATE[release.state] ?? NO_STATE_TODAY[release.state]}
              />
              {end && (
                <TwoLine
                  title="Test ends"
                  subtitle={`${formatTime(end.at)} UTC · shown read only in Tests`}
                />
              )}
              {workspace === 'enterprise' &&
                release.model === 'object' &&
                (release.metadata.behaviour === 'experiment' ||
                  release.metadata.behaviour === 'flip') && (
                  <Box flex={1} style={{textAlign: 'right'}}>
                    <Button
                      mode="ghost"
                      fontSize={1}
                      padding={2}
                      text={
                        release.metadata.behaviour === 'experiment'
                          ? 'Open the test in Personalization'
                          : 'Open in Campaigns'
                      }
                      onClick={() =>
                        release.metadata.behaviour === 'experiment'
                          ? openInTool('personalization', 'tests', rid)
                          : openInTool('personalization', 'campaigns')
                      }
                    />
                  </Box>
                )}
            </Flex>
          </ToolCard>

          <ToolTable
            title="Can it go?"
            count={gates.filter((g) => g.result !== 'pass').length || undefined}
            columns={GATE_COLUMNS}
            rows={gates}
            rowKey={(g) => g.kind}
            empty="No checks on this release."
            footer={
              coverage?.result === 'warns'
                ? 'The reader’s language comes first (decided 10 Dec). Add a version in those languages to reach their readers.'
                : undefined
            }
            renderCell={(g, column) => {
              switch (column.key) {
                case 'check':
                  return (
                    <TwoLine
                      title={GATE_WORDS[g.kind]}
                      extra={
                        <>
                          {g.kind === 'localeCoverage' &&
                            g.missingLocales?.map((m) => (
                              <ToneText key={`${m.group}${m.lane}`} tone="caution">
                                {docTitle(m.group)} · {titleOf(m)}: readers in{' '}
                                {m.locales.join(', ')} get their language version instead
                              </ToneText>
                            ))}
                          {g.kind !== 'localeCoverage' &&
                            g.failing.map((m) => (
                              <ToneText
                                key={`${m.group}${m.lane}`}
                                tone={g.result === 'blocks' ? 'critical' : 'caution'}
                              >
                                {docTitle(m.group)} · {titleOf(m)}
                              </ToneText>
                            ))}
                        </>
                      }
                    />
                  )
                case 'kind':
                  return (
                    <Text size={1} muted>
                      {g.required ? 'Required' : 'Warns only'}
                    </Text>
                  )
                case 'result':
                  return <Badge tone={RESULT_TONE[g.result]}>{RESULT_WORD[g.result]}</Badge>
                default:
                  return null
              }
            }}
          />

          <ToolTable
            title="Members"
            count={members.length}
            columns={
              members.some((m) => entryOf(m)?.stage)
                ? MEMBER_COLUMNS
                : MEMBER_COLUMNS.filter((c) => c.key !== 'stage')
            }
            rows={members}
            rowKey={(m) => `${m.group}${m.lane}`}
            empty="No members yet."
            footer={
              joined.length > 0 ? (
                <ToneText tone="caution">
                  {joined.length === 1 ? '1 version joined' : `${joined.length} versions joined`}{' '}
                  after scheduling and {joined.length === 1 ? 'is' : 'are'} not in:{' '}
                  {joined.map((m) => docTitle(m.group)).join(', ')}. Unschedule to add them.
                </ToneText>
              ) : isCampaign(release) ? (
                `This campaign's versions (keyed ${campaignKey(release)}). Served while a schedule row is live: ${scheduleOf(
                  release,
                )
                  .map(
                    (row) =>
                      `${row.title}${
                        Object.keys(row.scope).length
                          ? ` (${Object.entries(row.scope)
                              .map(([k, v]) => `${k}: ${v}`)
                              .join(', ')})`
                          : ''
                      }, ${row.start ? formatDate(row.start) : 'no start'} to ${row.end ? formatDate(row.end) : 'no end'}`,
                  )
                  .join('; ')}. Priority ${release.metadata.priority ?? 0}.`
              ) : release.membership.criteria?.dimension ? (
                `${release.membership.frozen ? 'Fixed when scheduled' : 'Live count'} from ${Object.entries(
                  release.membership.criteria.dimension,
                )
                  .map(([k, v]) => `${k}: ${v}`)
                  .join(' × ')}`
              ) : undefined
            }
            renderCell={(m, column) => {
              const e = entryOf(m)
              switch (column.key) {
                case 'document':
                  return <DocumentCell title={docTitle(m.group)} subtitle={m.group} />
                case 'version':
                  return (
                    <TwoLine
                      title={titleOf(m)}
                      badges={e?.mockOnly ? <StatusLabel status="new" /> : undefined}
                      extra={
                        e && e.definitions.length > 1 ? (
                          <Flex gap={1}>
                            <DefinitionSet ids={e.definitions} definitions={definitions} />
                          </Flex>
                        ) : undefined
                      }
                      subtitle={
                        m.mode
                          ? m.mode === 'reference'
                            ? 'Current draft'
                            : 'Prepared separately'
                          : undefined
                      }
                    />
                  )
                case 'status':
                  return (
                    <Text size={1} muted>
                      {e?.hasPublished ? 'Published' : 'Draft only'}
                    </Text>
                  )
                case 'stage':
                  return (
                    <Text size={1} muted>
                      {e?.stage ?? ''}
                    </Text>
                  )
                default:
                  return null
              }
            }}
          />

          <ToolCard
            title="The same release outside Studio"
            count={surfaces.length}
            headerActions={
              <Button
                mode="bleed"
                fontSize={1}
                padding={2}
                text={showApi ? 'Hide the API calls' : `Show the API calls (${surfaces.length})`}
                onClick={() => setShowApi((v) => !v)}
              />
            }
          >
            {showApi ? (
              surfaces.map((line, i) => (
                <Card key={line.surface} borderTop={i > 0} paddingX={4} paddingY={3}>
                  <Stack gap={3}>
                    <Flex gap={2} align="center">
                      <Text size={1} weight="medium">
                        {line.surface}
                      </Text>
                      <StatusLabel status={line.status} />
                    </Flex>
                    <Code size={1} style={{whiteSpace: 'pre-wrap'}}>
                      {line.code}
                    </Code>
                  </Stack>
                </Card>
              ))
            ) : (
              <Box paddingX={4} paddingY={3}>
                <Text muted size={1}>
                  {surfaces.map((l) => l.surface).join(' · ')}
                </Text>
              </Box>
            )}
          </ToolCard>
        </Stack>
      )}

      {tab === 'activity' && (
        <ToolCard title="Log" count={release.log.length} padded>
          <Stack gap={3}>
            {release.log.toReversed().map((l) => (
              <Text key={`${l.at}${l.text}`} size={1} muted>
                {formatTime(l.at)} · {l.by.kind === 'system' ? 'Server' : l.by.id} · {l.text}
              </Text>
            ))}
          </Stack>
        </ToolCard>
      )}

      <PrototypeClock workspace={workspace} now={now} />
    </ToolPage>
  )
}
