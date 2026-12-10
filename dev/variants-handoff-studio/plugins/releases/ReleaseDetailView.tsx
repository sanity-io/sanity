// R-T2 · The release object, R-T6 · Can it go?, R-T7 · Beyond the Studio UI. One release: the sentence, the window, what
// you can do now (the state machine's edges), the checks, the members with their language reach, the API surfaces,
// and the log. Opened as /releases-new/detail/<id>.
import {Badge, Box, Button, Card, Flex, Heading, Stack, Text} from '@sanity/ui'
import {Code} from '@sanity/ui/code'
import {useState} from 'react'
import {useRouter} from 'sanity/router'

import {
  evaluateGates,
  GATE_WORDS,
  GRADIENT_STATE,
  joinedAfterSchedule,
  KIND_WORDS,
  plainSentence,
  type ReleaseAction,
  type ReleaseError,
  resolveMembers,
  testEndDate,
  transitionsFor,
  windowOf,
} from '../_mock-lake/releases/contract'
import {type Workspace} from '../_mock-lake/releases/fixtures'
import {dispatch} from '../_mock-lake/releases/mockLake'
import {surfacesFor} from '../_mock-lake/releases/surfaces'
import {useOpenInTool, useToolItem} from '../shell/ToolShell'
import {PrototypeClock, StateBadge, StatusLabel} from './parts'
import {formatDate, formatTime, useReleases} from './useReleases'

const RESULT_TONE = {pass: 'positive', warns: 'caution', blocks: 'critical'} as const
const RESULT_WORD = {pass: 'Pass', warns: 'Warns', blocks: 'Blocks'} as const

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
      return `Not possible: ${e.hint}.`
    case 'doubleLive':
      return `Not possible: another release is already scheduled or live on ${e.group}.`
    default:
      return `Not possible (${e.code}).`
  }
}

export function ReleaseDetailView({workspace}: {workspace: Workspace}) {
  const {releases, now, index, definitions} = useReleases(workspace)
  const id = useToolItem()
  const router = useRouter()
  const openInTool = useOpenInTool()
  const [error, setError] = useState<string>()
  const release = releases.find((r) => r._id === `_.releases.${id}` || r._id === id) ?? releases[0]
  if (!release) return <Text muted>No releases.</Text>

  const rid = release._id.replace('_.releases.', '')
  const w = windowOf(release)
  const gates = evaluateGates(release, index)
  const members = resolveMembers(release, index)
  const joined = joinedAfterSchedule(release, index)
  const end = testEndDate(release)
  const titleOf = (lane: string) =>
    lane === 'default' ? 'Default draft' : (definitions.find((d) => d.id === lane)?.title ?? lane)
  const docTitle = (group: string) => index.find((e) => e.group === group)?.title ?? group
  const coverage = gates.find((g) => g.kind === 'localeCoverage')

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

  return (
    <Stack gap={5}>
      <PrototypeClock workspace={workspace} now={now} />
      <Box>
        <Button
          mode="bleed"
          fontSize={1}
          padding={2}
          text="← All releases"
          onClick={() => router.navigate({view: 'overview'})}
        />
      </Box>

      <Stack gap={3}>
        <Flex gap={2} align="center" wrap="wrap">
          <Heading size={2}>{release.metadata.title}</Heading>
          <StateBadge state={release.state} />
          <Badge>
            {release.model === 'legacy'
              ? 'Today’s model'
              : KIND_WORDS[release.metadata.releaseKind].label}
          </Badge>
        </Flex>
        <Text size={2}>{plainSentence(release, index, definitions)}</Text>
        <Text size={1} muted>
          Owner: {release.metadata.owner.name} · Window: {formatDate(w.start)} – {formatDate(w.end)}{' '}
          ({w.source === 'armed' ? 'scheduled' : 'intended, not scheduled'}) · State in gradient
          today: {GRADIENT_STATE[release.state] ?? 'new state'}
        </Text>
        {workspace === 'enterprise' &&
          release.model === 'object' &&
          (release.metadata.behaviour === 'experiment' ||
            release.metadata.behaviour === 'flip') && (
            <Flex>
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
            </Flex>
          )}
        {end && (
          <Card padding={3} radius={2} tone="primary" border>
            <Text size={1}>
              This release runs a test. The test ends {formatTime(end.at)} UTC. The Tests view shows
              this date read only (decided 12 Nov).
            </Text>
          </Card>
        )}
      </Stack>

      <Stack gap={2}>
        <Heading as="h3" size={0}>
          What you can do now
        </Heading>
        <Flex gap={2} wrap="wrap">
          {userEdges.map((t) => {
            const action = actionFor(t.action)
            return action ? (
              <Button
                key={t.action}
                text={t.label}
                mode={t.reversible ? 'ghost' : 'default'}
                tone={t.reversible ? 'default' : 'primary'}
                onClick={() => run(action)}
              />
            ) : null
          })}
          {release.state === 'ended' &&
            release.metadata.experiment &&
            ['default', ...release.metadata.experiment.arms].map((arm) => (
              <Button
                key={arm}
                text={`Pick ${arm === 'default' ? 'Default' : titleOf(arm)}`}
                tone="primary"
                onClick={() => run({type: 'sanity.action.release.pickWinner', releaseId: rid, arm})}
              />
            ))}
          {!userEdges.length && !release.metadata.experiment && (
            <Text size={1} muted>
              Nothing to do.{' '}
              {release.state === 'armed' ? 'The server starts it at the start time.' : ''}
            </Text>
          )}
        </Flex>
        {error && (
          <Card padding={3} radius={2} tone="critical" border>
            <Text size={1}>{error}</Text>
          </Card>
        )}
        <Text size={1} muted>
          {release.metadata.behaviour === 'flip'
            ? 'No Pause: to pause a campaign, end it now and run it again later. '
            : ''}
          Moves that can't be undone are filled buttons.
        </Text>
      </Stack>

      <Stack gap={2}>
        <Heading as="h3" size={0}>
          Can it go?
        </Heading>
        {gates.map((g) => (
          <Card key={g.kind} padding={3} radius={2} border tone={RESULT_TONE[g.result]}>
            <Stack gap={2}>
              <Flex gap={2} align="center">
                <Badge tone={RESULT_TONE[g.result]}>{RESULT_WORD[g.result]}</Badge>
                <Text size={1} weight="medium">
                  {GATE_WORDS[g.kind]}
                </Text>
                <Text size={1} muted>
                  {g.required ? 'required' : 'warns only'}
                </Text>
              </Flex>
              {g.kind === 'localeCoverage' &&
                g.missingLocales?.map((m) => (
                  <Text key={`${m.group}${m.lane}`} size={1} muted>
                    {docTitle(m.group)} · {titleOf(m.lane)}: readers in {m.locales.join(', ')} get
                    their language version instead.
                  </Text>
                ))}
              {g.kind !== 'localeCoverage' &&
                g.failing.map((m) => (
                  <Text key={`${m.group}${m.lane}`} size={1} muted>
                    {docTitle(m.group)} · {titleOf(m.lane)}
                  </Text>
                ))}
            </Stack>
          </Card>
        ))}
        {coverage?.result === 'warns' && (
          <Text size={1} muted>
            The reader’s language comes first (decided 10 Dec). Add a version in those languages to
            reach their readers.
          </Text>
        )}
      </Stack>

      <Stack gap={2}>
        <Heading as="h3" size={0}>
          Members · {members.length}
          {release.membership.criteria?.dimension &&
            ` · ${release.membership.frozen ? 'frozen when scheduled' : 'live count'} from ${Object.entries(
              release.membership.criteria.dimension,
            )
              .map(([k, v]) => `${k}: ${v}`)
              .join(' × ')}`}
        </Heading>
        {joined.length > 0 && (
          <Card padding={3} radius={2} tone="caution" border>
            <Text size={1}>
              {joined.length} joined after scheduling and are not in:{' '}
              {joined.map((m) => docTitle(m.group)).join(', ')}. Unschedule to add them.
            </Text>
          </Card>
        )}
        {members.map((m) => {
          const e = index.find((x) => x.group === m.group && x.lane === m.lane)
          return (
            <Card key={`${m.group}${m.lane}`} padding={2} radius={2} border>
              <Flex gap={3} align="center">
                <Text size={1} style={{flex: 2}}>
                  {docTitle(m.group)}
                </Text>
                <Text size={1} muted style={{flex: 2}}>
                  {titleOf(m.lane)}
                  {m.mode
                    ? ` · ${m.mode === 'reference' ? 'current draft' : 'prepared separately'}`
                    : ''}
                </Text>
                <Text size={1} muted style={{flex: 1}}>
                  {e?.hasPublished ? 'Published' : 'Draft only'}
                </Text>
                <Text size={1} muted style={{flex: 1}}>
                  {e?.stage ?? ''}
                </Text>
                {e?.mockOnly && <StatusLabel status="new" />}
              </Flex>
            </Card>
          )
        })}
      </Stack>

      <Stack gap={2}>
        <Heading as="h3" size={0}>
          The same release outside Studio
        </Heading>
        {surfacesFor(release).map((line) => (
          <Card key={line.surface} padding={3} radius={2} border>
            <Stack gap={2}>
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
        ))}
      </Stack>

      <Stack gap={2}>
        <Heading as="h3" size={0}>
          Log
        </Heading>
        {release.log.toReversed().map((l, i) => (
          <Text key={i} size={1} muted>
            {formatTime(l.at)} · {l.by.kind === 'system' ? 'Server' : l.by.id} · {l.text}
          </Text>
        ))}
      </Stack>
    </Stack>
  )
}
