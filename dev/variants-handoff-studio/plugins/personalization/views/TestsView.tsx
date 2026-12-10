// X-T1 · Tests list (Personalization › Tests). Reads the releases mock: a test is a release of kind `experiment`.
// D2 (12 Nov): the end date is stored on the release and shown here read only. The control is always Default: given,
// not chosen. Sanity does not split traffic or compute results; the platform does, so results are a link-out for now.
import {LockIcon} from '@sanity/icons/Lock'
import {Badge, Box, Button, Card, Flex, Heading, Stack, Text} from '@sanity/ui'
import {useSyncExternalStore} from 'react'

import {armsLocked, type Release, STATE_WORDS} from '../../_mock-lake/releases/contract'
import {type Workspace} from '../../_mock-lake/releases/fixtures'
import {getVersion, laneIndex, listTests, now, subscribe} from '../../_mock-lake/releases/mockLake'
import {useOpenInTool, useToolItem} from '../../shell/ToolShell'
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
  // Opened from Needs attention on one test (`/tests/rButtonTest`): that row is highlighted.
  const focused = useToolItem()
  const openInTool = useOpenInTool()

  return (
    <Box padding={5}>
      <Stack gap={5}>
        <Stack gap={3}>
          <Flex gap={2}>
            <Badge>X-T1</Badge>
            <Badge tone="caution">Mock data · releases mock</Badge>
          </Flex>
          <Heading as="h2" size={3}>
            Tests
          </Heading>
          <Text muted size={1}>
            A test is a release in experiment mode. Its end date comes from the release and can only
            be changed there. Default is always the control. Results come from the experimentation
            platform.
          </Text>
          <Text muted size={0}>
            Prototype clock: {formatDate(clock)}
          </Text>
        </Stack>

        {tests.length === 0 ? (
          <Card padding={4} radius={2} border tone="transparent">
            <Text muted size={1}>
              No tests in this workspace.
            </Text>
          </Card>
        ) : (
          <Card radius={2} border>
            <Stack>
              <Flex paddingX={3} paddingY={2} gap={3}>
                <ColumnHead flex={2}>Test</ColumnHead>
                <ColumnHead flex={2}>Arms</ColumnHead>
                <ColumnHead flex={1}>Status</ColumnHead>
                <ColumnHead flex={1}>Ends</ColumnHead>
                <ColumnHead flex={1}>Results</ColumnHead>
              </Flex>
              {tests.map(({release, end, arms}) => {
                const experiment = release.metadata.experiment
                const locked = armsLocked(release)
                const step = nextStep(release)
                const gaps = localeGaps(index, (e) => arms.includes(e.lane))
                return (
                  <Card
                    key={release._id}
                    borderTop
                    paddingX={3}
                    paddingY={3}
                    style={
                      release._id.split('.').pop() === focused
                        ? {boxShadow: 'inset 3px 0 0 var(--card-focus-ring-color)'}
                        : undefined
                    }
                    data-focused={release._id.split('.').pop() === focused ? '' : undefined}
                    data-test-row={release._id}
                  >
                    <Flex gap={3} align="flex-start">
                      <Stack flex={2} gap={2}>
                        <Text size={1} weight="medium">
                          {release.metadata.title}
                        </Text>
                        <Text muted size={0}>
                          Run by {release.metadata.owner.name}
                        </Text>
                        {release._id.split('.').pop() === focused && (
                          <Text size={0} style={{color: 'var(--card-focus-ring-color)'}}>
                            Opened from Needs attention
                          </Text>
                        )}
                        {step && (
                          <Text size={0} style={{color: 'var(--card-badge-caution-fg-color)'}}>
                            {step}
                          </Text>
                        )}
                      </Stack>
                      <Stack flex={2} gap={2}>
                        <Flex gap={1} wrap="wrap">
                          <Badge>Default · control</Badge>
                          {arms.map((arm) => (
                            <Badge
                              key={arm}
                              tone={experiment?.winner === arm ? 'positive' : 'primary'}
                            >
                              {armLabel(arm)}
                            </Badge>
                          ))}
                        </Flex>
                        {locked && (
                          <Flex gap={1} align="center">
                            <Text muted size={0}>
                              <LockIcon />
                            </Text>
                            <Text muted size={0}>
                              Arms locked while the test runs
                            </Text>
                          </Flex>
                        )}
                        {gaps.length > 0 && (
                          <Text size={0} style={{color: 'var(--card-badge-caution-fg-color)'}}>
                            Arms have no version for {gapSentence(gaps)}. Results measure
                            source-language readers only
                          </Text>
                        )}
                      </Stack>
                      <Box flex={1}>
                        <Badge tone={release.state === 'live' ? 'positive' : 'default'}>
                          {STATE_WORDS[release.state]}
                        </Badge>
                      </Box>
                      <Stack flex={1} gap={2}>
                        <Text size={1}>{end ? formatDate(end.at) : 'No end date'}</Text>
                        <Text muted size={0}>
                          {end
                            ? end.source === 'armed'
                              ? 'From the release'
                              : 'Planned on the release'
                            : 'Set it on the release'}
                        </Text>
                      </Stack>
                      <Stack flex={1} gap={2}>
                        <Text size={1}>
                          {experiment ? PROVIDER_WORDS[experiment.provider] : '—'}
                        </Text>
                        <Text muted size={0}>
                          Open in the platform
                        </Text>
                        <Box>
                          <Button
                            mode="bleed"
                            fontSize={0}
                            padding={1}
                            text="Open release"
                            onClick={() =>
                              openInTool('releases-new', 'detail', release._id.split('.').pop())
                            }
                          />
                        </Box>
                      </Stack>
                    </Flex>
                  </Card>
                )
              })}
            </Stack>
          </Card>
        )}
      </Stack>
    </Box>
  )
}

function ColumnHead({flex, children}: {flex: number; children: string}) {
  return (
    <Box flex={flex}>
      <Text muted size={0} weight="medium">
        {children}
      </Text>
    </Box>
  )
}
