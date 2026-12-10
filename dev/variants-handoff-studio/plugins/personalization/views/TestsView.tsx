// X-T1 · Tests list (Personalization › Tests). Reads the releases mock: a test is a release of kind `experiment`.
// D2 (12 Nov): the end date is stored on the release and shown here read only. The control is always Default: given,
// not chosen. Sanity does not split traffic or compute results; the platform does, so results are a link-out for now.
import {LockIcon} from '@sanity/icons/Lock'
import {Badge, Button, Flex, Stack, Text} from '@sanity/ui'
import {useSyncExternalStore} from 'react'

import {armsLocked, type Release, STATE_WORDS} from '../../_mock-lake/releases/contract'
import {type Workspace} from '../../_mock-lake/releases/fixtures'
import {getVersion, laneIndex, listTests, now, subscribe} from '../../_mock-lake/releases/mockLake'
import {useOpenInTool, useToolItem} from '../../shell/ToolShell'
import {Callout, type Column, ToneText, ToolPage, ToolTable, TwoLine} from '../../shell/ui'
import {gapSentence, localeGaps} from '../localeReach'

const PROVIDER_WORDS: Record<NonNullable<Release['metadata']['experiment']>['provider'], string> = {
  'vercel-flags': 'Vercel Flags',
  'launchdarkly': 'LaunchDarkly',
  'statsig': 'Statsig',
  'growthbook': 'GrowthBook',
  'posthog': 'PostHog',
  'amplitude': 'Amplitude',
}

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})
const formatDate = (iso: string) => dateFormat.format(new Date(iso))

/** A test's arm list as the reader thinks of it: Default (the control) first, then the variant arms. */
function armLabel(id: string) {
  return id.replace(/^exp-/, '').replace(/-/g, ' ')
}

/** What the row asks the reader to do next, if anything. */
function nextStep(release: Release): string | undefined {
  if (release.state === 'ended' && !release.metadata.experiment?.winner) return 'Pick a winner'
  if (release.state === 'planning') return 'Set an end date on the release to schedule it'
  return undefined
}

export function TestsView({workspace}: {workspace: Workspace}) {
  useSyncExternalStore(subscribe, getVersion)
  const tests = listTests(workspace)
  const clock = now(workspace)
  const index = laneIndex(workspace)
  // Opened from a link on one test (`/tests/rButtonTest`): that row is highlighted.
  const focused = useToolItem()
  const openInTool = useOpenInTool()

  const columns: Column[] = [
    {key: 'test', title: 'Test'},
    {key: 'arms', title: 'Arms', width: 230},
    {key: 'status', title: 'Status', width: 140},
    {key: 'ends', title: 'Ends', width: 140},
    {key: 'results', title: 'Results', width: 140},
    {key: 'open', title: '', width: 150, align: 'end'},
  ]
  const rows = tests.map((test) => ({
    ...test,
    id: test.release._id.split('.').pop() ?? test.release._id,
    gaps: localeGaps(index, (e) => e.definitions.some((id) => test.arms.includes(id))),
  }))

  return (
    <ToolPage
      title="Tests"
      subtitle="A test is a release with arms. Default is always the control. The end date comes from the release."
      note={`X-T1 · mock data from the releases mock · prototype clock ${formatDate(clock)}`}
    >
      <ToolTable
        columns={columns}
        rows={rows}
        rowKey={(row) => row.release._id}
        empty="No tests in this workspace."
        footer={`${rows.length} tests · arms are locked while a test is armed or live`}
        rowProps={(row) => ({
          'data-test-row': row.release._id,
          'data-focused': row.id === focused ? '' : undefined,
          'style':
            row.id === focused
              ? {boxShadow: 'inset 3px 0 0 var(--card-focus-ring-color)'}
              : undefined,
        })}
        renderCell={(row, column) => {
          const {release, end, arms} = row
          const experiment = release.metadata.experiment
          const step = nextStep(release)
          switch (column.key) {
            case 'test':
              return (
                <TwoLine
                  title={release.metadata.title}
                  subtitle={`Run by ${release.metadata.owner.name}`}
                  extra={
                    <>
                      {row.id === focused && (
                        <Text size={1} style={{color: 'var(--card-focus-ring-color)'}}>
                          Opened from a link
                        </Text>
                      )}
                      {row.gaps.length > 0 && (
                        <ToneText tone="caution">
                          Misses {gapSentence(row.gaps)}: results measure source-language readers
                          only
                        </ToneText>
                      )}
                    </>
                  }
                />
              )
            case 'arms':
              return (
                <Stack gap={2}>
                  <Flex gap={1} wrap="wrap">
                    <Badge>Default · control</Badge>
                    {arms.map((arm) => (
                      <Badge key={arm} tone={experiment?.winner === arm ? 'positive' : 'primary'}>
                        {armLabel(arm)}
                      </Badge>
                    ))}
                  </Flex>
                  {armsLocked(release) && (
                    <Flex gap={1} align="center">
                      <Text muted size={1}>
                        <LockIcon />
                      </Text>
                      <Text muted size={1}>
                        Locked while it runs
                      </Text>
                    </Flex>
                  )}
                </Stack>
              )
            case 'status':
              return step === 'Pick a winner' ? (
                <Badge tone="critical">No winner yet</Badge>
              ) : (
                <Badge tone={release.state === 'live' ? 'positive' : 'default'}>
                  {STATE_WORDS[release.state]}
                </Badge>
              )
            case 'ends':
              return (
                <TwoLine
                  title={end ? formatDate(end.at) : 'No end date'}
                  subtitle={
                    end
                      ? end.source === 'armed'
                        ? 'From the release'
                        : 'Planned on the release'
                      : 'Set it on the release'
                  }
                />
              )
            case 'results':
              return (
                <TwoLine
                  title={experiment ? PROVIDER_WORDS[experiment.provider] : '—'}
                  subtitle={experiment ? 'Open in the platform' : undefined}
                />
              )
            default:
              return (
                <Button
                  mode="ghost"
                  fontSize={1}
                  padding={3}
                  text={step === 'Pick a winner' ? 'Pick a winner' : 'Open release'}
                  onClick={() => openInTool('releases-new', 'detail', row.id)}
                />
              )
          }
        }}
      />
      <Callout
        title="Results come from your experimentation platform"
        badge={<Badge tone="primary">21 May</Badge>}
      >
        Studio shows the arms, who runs the test and when it ends. Reading the numbers and promoting
        the winner arrive with Results.
      </Callout>
    </ToolPage>
  )
}
