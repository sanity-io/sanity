import {EditIcon} from '@sanity/icons/Edit'
import {SparklesIcon} from '@sanity/icons/Sparkles'
import {type User} from '@sanity/types'
// oxlint-disable-next-line no-restricted-imports -- mirrors DocumentStatusLine's status button
import {AvatarStack, Button, Card, Stack, Heading} from '@sanity/ui'
import {getTheme_v2, type Theme} from '@sanity/ui/theme'
import {type Meta, type StoryObj} from '@storybook/react-vite'
import {
  LocaleProvider,
  type RelativeTimeOptions,
  TIMELINE_ITEM_I18N_KEY_MAPPING,
  UserAvatar,
  useRelativeTime,
  useTranslation,
} from 'sanity'
import {css, styled} from 'styled-components'
import {Box, Flex, Icon, Text, VStack} from 'ui5'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {Tooltip} from '../../../../../ui-components/tooltip/Tooltip'

const JORDAN: User = {id: 'p-jordan', displayName: 'Jordan Lawrence'}
const ALICE: User = {id: 'p-alice', displayName: 'Alice Smith'}

const UNKNOWN_APP = null

interface Contributor {
  user: User
  apps: Array<string | null>
}

type Variant = 'single' | 'A' | 'B' | 'C'

interface Scenario {
  id: string
  label: string
  note: string
  minutesAgo: number
  variant: Variant
  contributors: Contributor[]
}

const SCENARIOS: Scenario[] = [
  {
    id: 's1',
    label: '1. One person via Content Agent',
    note: 'Badge on the avatar, "via" next to the time and in the hover tooltip',
    minutesAgo: 3,
    variant: 'single',
    contributors: [{user: JORDAN, apps: ['Content Agent']}],
  },
  {
    id: 's2',
    label: '2. One person via Sanity MCP Server',
    note: 'Same treatment, different app name',
    minutesAgo: 18,
    variant: 'single',
    contributors: [{user: JORDAN, apps: ['Sanity MCP Server']}],
  },
  {
    id: 's3',
    label: '3. Unknown or deleted app',
    note: 'The actor URN no longer resolves to an app name',
    minutesAgo: 45,
    variant: 'single',
    contributors: [{user: JORDAN, apps: [UNKNOWN_APP]}],
  },
  {
    id: 's4',
    label: '4. Normal edit, no app',
    note: 'Unchanged from today',
    minutesAgo: 70,
    variant: 'single',
    contributors: [{user: ALICE, apps: []}],
  },
  {
    id: 's5a',
    label: '5A. Grouped - badge per avatar',
    note: 'Jordan via Content Agent + Alice directly. Badge on Jordan only; names in the hover tooltip. Latest edit is by Jordan',
    minutesAgo: 120,
    variant: 'A',
    contributors: [
      {user: JORDAN, apps: ['Content Agent']},
      {user: ALICE, apps: []},
    ],
  },
  {
    id: 's5b',
    label: '5B. Grouped - one summary line',
    note: 'No per-avatar badge; one line under the entry',
    minutesAgo: 120,
    variant: 'B',
    contributors: [
      {user: JORDAN, apps: ['Content Agent']},
      {user: ALICE, apps: []},
    ],
  },
  {
    id: 's5c',
    label: '5C. Grouped - badge and summary line',
    note: 'A and B together',
    minutesAgo: 120,
    variant: 'C',
    contributors: [
      {user: JORDAN, apps: ['Content Agent']},
      {user: ALICE, apps: []},
    ],
  },
  {
    id: 's6',
    label: '6. One person via two apps',
    note: 'Jordan used Content Agent and Claude inside one 5-minute entry; the latest edit was via Claude',
    minutesAgo: 200,
    variant: 'single',
    contributors: [{user: JORDAN, apps: ['Content Agent', 'Claude']}],
  },
]

const NOW = Date.now()

function timestampOf(scenario: Scenario): Date {
  return new Date(NOW - scenario.minutesAgo * 60_000)
}

const RELATIVE_TIME_OPTIONS: RelativeTimeOptions = {minimal: true, useTemporalPhrase: true}

const listFormat = new Intl.ListFormat('en', {style: 'long', type: 'conjunction'})

function formatApps(apps: Array<string | null>): string {
  return listFormat.format(apps.map((app) => app ?? 'an app'))
}

const BadgeAnchor = styled.span`
  position: relative;
  display: inline-flex;
  flex-shrink: 0;
  vertical-align: top;
  line-height: 0;
`

const BadgeCorner = styled.div`
  position: absolute;
  right: -4px;
  bottom: -4px;
  line-height: 0;
`

const ACTOR_BADGE_SIZE = 11

const ActorBadgeDisc = styled.span<{theme: Theme}>(({theme}) => {
  const {color} = getTheme_v2(theme)
  const {bg, fg} = color.avatar.purple

  return css`
    display: flex;
    align-items: center;
    justify-content: center;
    width: ${ACTOR_BADGE_SIZE}px;
    height: ${ACTOR_BADGE_SIZE}px;
    overflow: hidden;
    border-radius: 50%;
    background: ${bg};
    color: ${fg};
    box-shadow: 0 0 0 1.5px var(--card-bg-color, ${color.bg});

    & svg {
      width: ${ACTOR_BADGE_SIZE}px;
      height: ${ACTOR_BADGE_SIZE}px;
    }

    & svg path {
      stroke-width: 1.7;
    }
  `
})

const IconBox = styled(Flex)<{$color: 'yellow'}>((props) => {
  const theme = getTheme_v2(props.theme)
  const {bg, fg} = theme.color.avatar[props.$color]

  return css`
    background-color: ${bg};
    box-shadow: 0 0 0 1px var(--card-bg-color);
    position: absolute;
    width: ${theme.avatar.sizes[0].size}px;
    height: ${theme.avatar.sizes[0].size}px;
    right: -3px;
    bottom: -3px;
    border-radius: 50%;

    & svg {
      --icon-color: ${fg};
    }
  `
})

function BadgedAvatar(props: {contributor: Contributor; showBadge: boolean}) {
  const {contributor, showBadge} = props
  const avatar = <UserAvatar user={contributor.user} size={0} withTooltip={false} hideTitle />

  if (showBadge && contributor.apps.length > 0) {
    return (
      <BadgeAnchor>
        {avatar}
        <BadgeCorner>
          <ActorBadgeDisc title={formatApps(contributor.apps)}>
            <SparklesIcon aria-hidden />
          </ActorBadgeDisc>
        </BadgeCorner>
      </BadgeAnchor>
    )
  }

  return avatar
}

function ContributorLine(props: {contributor: Contributor; showVia: boolean}) {
  const {contributor, showVia} = props
  const hasApps = showVia && contributor.apps.length > 0

  return (
    <Flex alignItems="center" gap={2} padding={1}>
      <BadgedAvatar contributor={contributor} showBadge={hasApps} />
      <Text size={1} as="div" trim>
        <span style={{color: 'var(--card-fg-color)'}}>{contributor.user.displayName}</span>
        {hasApps && (
          <span style={{color: 'var(--card-muted-fg-color)'}}>
            {' via '}
            {formatApps(contributor.apps)}
          </span>
        )}
      </Text>
    </Flex>
  )
}

function ChangesByList(props: {scenario: Scenario}) {
  const {scenario} = props
  const {t} = useTranslation('studio')
  const showVia = scenario.variant !== 'B'

  return (
    <Flex paddingBottom={1} flexDirection="column" flexShrink={0}>
      <Box padding={1} paddingBottom={2}>
        <Text size={1} weight="medium" as="div" trim>
          {t('timeline.changes.title')}
        </Text>
      </Box>
      {scenario.contributors.map((contributor) => (
        <ContributorLine key={contributor.user.id} contributor={contributor} showVia={showVia} />
      ))}
    </Flex>
  )
}

function ProtoEvent(props: {scenario: Scenario}) {
  const {scenario} = props
  const {t} = useTranslation('studio')
  const {variant, contributors} = scenario
  const timestamp = timestampOf(scenario)
  const timeAgo = useRelativeTime(timestamp, RELATIVE_TIME_OPTIONS)

  const isSingle = variant === 'single'
  const showBadges = variant !== 'B'
  const allApps = contributors.flatMap((contributor) => contributor.apps)
  const singleApps = isSingle ? allApps : []
  const showSummaryLine = (variant === 'B' || variant === 'C') && allApps.length > 0

  return (
    <Flex alignItems="center" gap={3}>
      <div style={{position: 'relative'}}>
        <AvatarStack maxLength={3} size={2}>
          {contributors.map((contributor) => (
            <UserAvatar key={contributor.user.id} user={contributor.user} withTooltip={false} />
          ))}
        </AvatarStack>
        <IconBox alignItems="center" justifyContent="center" $color="yellow">
          <Icon icon={EditIcon} size={0} />
        </IconBox>
      </div>
      <VStack gap={2}>
        <Text size={1} weight="medium" as="div" trim>
          {t(TIMELINE_ITEM_I18N_KEY_MAPPING.draft.editDocumentVersion)}
        </Text>
        <Text as="div" size={1} muted trim>
          {timeAgo}
          {singleApps.length > 0 && ` · via ${formatApps(singleApps)}`}
        </Text>
        {showSummaryLine && (
          <Text as="div" size={1} muted trim>
            Includes changes via {formatApps(allApps)}
          </Text>
        )}
      </VStack>
      <Flex flexBasis="0%" flexGrow={1} justifyContent="flex-end" alignItems="center">
        <Tooltip placement="top" content={<ChangesByList scenario={scenario} />} portal>
          <Box paddingLeft={2} paddingY={2}>
            <AvatarStack maxLength={3} size={0}>
              {contributors.map((contributor) => (
                <BadgedAvatar
                  key={contributor.user.id}
                  contributor={contributor}
                  showBadge={showBadges}
                />
              ))}
            </AvatarStack>
          </Box>
        </Tooltip>
      </Flex>
    </Flex>
  )
}

function ProtoStatusLine(props: {scenario: Scenario}) {
  const {scenario} = props
  const {t} = useTranslation('studio')
  const [latestEditor] = scenario.contributors
  const latestApps = latestEditor.apps.slice(-1)
  const timestamp = timestampOf(scenario)
  const relativeTime = useRelativeTime(timestamp, RELATIVE_TIME_OPTIONS)

  return (
    <Flex>
      <Button mode="bleed" padding={2} muted>
        <Flex alignItems="center" flexBasis="auto" flexGrow={0} flexShrink={0} gap={3}>
          <div style={{display: 'flex', margin: -5}}>
            <BadgedAvatar contributor={{user: latestEditor.user, apps: latestApps}} showBadge />
          </div>
          <Text muted size={1} as="div" trim>
            {t(TIMELINE_ITEM_I18N_KEY_MAPPING.draft.editDocumentVersion)} {relativeTime}
            {latestApps.length > 0 && ` · via ${formatApps(latestApps)}`}
          </Text>
        </Flex>
      </Button>
    </Flex>
  )
}

type View = 'history' | 'statusBar'

const STATUS_BAR_SCENARIO_IDS = ['s1', 's2', 's3', 's4', 's5a', 's6']

const STATUS_BAR_LABELS: Record<string, string> = {
  s5a: '5. Grouped entry - Jordan via Content Agent, then Alice',
}

function HistoryScenario(props: {scenario: Scenario}) {
  const {scenario} = props

  return (
    <Stack gap={2} data-testid={`scenario-${scenario.id}`} paddingBottom={4}>
      <Text size={1} weight="semibold">
        {scenario.label}
      </Text>
      <Text size={0} muted>
        {scenario.note}
      </Text>
      <Card as="button" padding={2} radius={2} data-ui="timelineItem" style={{width: '100%'}}>
        <ProtoEvent scenario={scenario} />
      </Card>
    </Stack>
  )
}

function StatusBarScenario(props: {scenario: Scenario}) {
  const {scenario} = props

  return (
    <Stack gap={2} data-testid={`status-${scenario.id}`} paddingBottom={3}>
      <Text size={1} weight="semibold">
        {STATUS_BAR_LABELS[scenario.id] ?? scenario.label}
      </Text>
      <Card borderTop paddingY={1} paddingX={2}>
        <ProtoStatusLine scenario={scenario} />
      </Card>
    </Stack>
  )
}

const VIEW_COPY: Record<View, {heading: string; note: string}> = {
  history: {
    heading: 'History pane',
    note: 'Hover the avatars on the right of each entry to see the "Changes by" tooltip.',
  },
  statusBar: {
    heading: 'Document status bar',
    note: 'The status bar shows the latest edit only.',
  },
}

function Column(props: {scheme: 'light' | 'dark'; view: View}) {
  const {scheme, view} = props
  const {heading, note} = VIEW_COPY[view]
  const scenarios =
    view === 'history'
      ? SCENARIOS
      : SCENARIOS.filter((scenario) => STATUS_BAR_SCENARIO_IDS.includes(scenario.id))

  return (
    <Card scheme={scheme} padding={3} radius={3} border style={{width: 360, flexShrink: 0}}>
      <Stack gap={3}>
        <Heading size={0}>
          {heading} ({scheme})
        </Heading>
        <Text size={1} muted>
          {note}
        </Text>
        {scenarios.map((scenario) =>
          view === 'history' ? (
            <HistoryScenario key={scenario.id} scenario={scenario} />
          ) : (
            <StatusBarScenario key={scenario.id} scenario={scenario} />
          ),
        )}
      </Stack>
    </Card>
  )
}

function ActorAttributionHarness(props: {view: View}) {
  const {view} = props

  return (
    <TestWrapper schemaTypes={[]}>
      <LocaleProvider>
        <Flex gap={4} padding={4} alignItems="flex-start" style={{flexWrap: 'wrap'}}>
          <Column scheme="light" view={view} />
          <Column scheme="dark" view={view} />
        </Flex>
      </LocaleProvider>
    </TestWrapper>
  )
}

const meta = {
  title: 'Prototype/Actor attribution',
  component: ActorAttributionHarness,
} satisfies Meta<typeof ActorAttributionHarness>

export default meta
type Story = StoryObj<typeof meta>

export const HistoryPane: Story = {name: 'History pane', args: {view: 'history'}}

export const StatusBar: Story = {name: 'Status bar', args: {view: 'statusBar'}}
