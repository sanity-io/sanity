import {useTelemetry} from '@sanity/telemetry/react'
import {Card, useTheme} from '@sanity/ui'
import {clsx} from 'clsx'
import {type ComponentPropsWithRef, use, useEffect, useMemo, useRef} from 'react'
import {
  HasUsedScheduledPublishingPromiseContext,
  ScheduledPublishingModePromiseContext,
} from 'sanity/_singletons'
import {Link, type RouterContextValue, useRouter} from 'sanity/router'
import {Text, Container, Box, Flex, type FlexProps} from 'ui5'

import {TimeZoneButton} from '../../components/timeZone/timeZoneButton/TimeZoneButton'
import {useTimeZone} from '../../hooks/useTimeZone'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {useScheduledDraftsEnabled} from '../../singleDocRelease/hooks/useScheduledDraftsEnabled'
import {RELEASES_SCHEDULED_DRAFTS_INTENT} from '../../singleDocRelease/plugin'
import {useWorkspace} from '../../studio/workspace'
import {NavigatedToScheduledPublishingTool} from '../__telemetry__/scheduledPublishing.telemetry'
import TimeZoneButtonElementQuery from '../components/dialogs/TimeZoneButtonElementQuery'
import ErrorCallout from '../components/errorCallout/ErrorCallout'
import InfoCallout from '../components/infoCallout/InfoCallout'
import {
  SCHEDULE_FILTERS,
  SCHEDULED_PUBLISHING_TIME_ZONE_SCOPE,
  TOOL_HEADER_HEIGHT,
} from '../constants'
import usePollSchedules from '../hooks/usePollSchedules'
import {type Schedule, type ScheduleState} from '../types'
import {SchedulesProvider} from './contexts/schedules'
import {ScheduleFilters} from './scheduleFilters'
import {
  DATE_SLUG_FORMAT,
  getScheduleStateFromRouterState,
  getSelectedDateFromRouterState,
} from './scheduleRouterState'
import {Schedules} from './schedules'
import SchedulesContextMenu from './schedulesContextMenu/SchedulesContextMenu'
import {column} from './Tool.css'
import {ToolCalendar} from './toolCalendar'

type ColumnProps = Omit<FlexProps, 'flexDirection'> &
  Omit<ComponentPropsWithRef<'div'>, keyof FlexProps>

// `flexDirection` comes after the spread so it wins over a caller's value, as `.attrs` did.
function Column(props: ColumnProps) {
  const {className, ref, ...rest} = props

  return <Flex {...rest} className={clsx(column, className)} flexDirection="column" ref={ref} />
}

const NO_SCHEDULE: Schedule[] = []

function ScheduledDraftsBanner() {
  const router = useRouter()
  const isScheduledDraftsEnabled = useScheduledDraftsEnabled()

  const releasesUrl = router.resolveIntentLink(RELEASES_SCHEDULED_DRAFTS_INTENT, {view: 'drafts'})

  if (isScheduledDraftsEnabled) {
    return (
      <Card padding={4} tone="caution">
        <Flex gap={3} alignItems="center" justifyContent="center">
          <Text size={1} weight="medium" as="div" trim={true} tone="caution">
            Scheduled Drafts is enabled for this Studio. All new Scheduled Drafts will be{' '}
            <Link href={releasesUrl}>available here</Link>
          </Text>
        </Flex>
      </Card>
    )
  }
}

export default function Tool() {
  const router = useRouter()
  const {scheduledPublishing} = useWorkspace()

  const {sanity: theme} = useTheme()
  const {error, isInitialLoading, schedules = NO_SCHEDULE} = usePollSchedules()
  const {t} = useTranslation()
  // Both settle under the tool's own loading block (`RenderTool` wraps each tool in a `Suspense`)
  const modePromise = use(ScheduledPublishingModePromiseContext)
  const hasUsedPromise = use(HasUsedScheduledPublishingPromiseContext)
  const mode = modePromise ? use(modePromise) : null
  // A failed feature check settles the answer on its own: the probe is not waited for then
  const hasUsed = mode !== null && hasUsedPromise ? use(hasUsedPromise) : false
  const enabled = mode !== null && hasUsed
  const telemetry = useTelemetry()

  // The studio keeps visited tools mounted in a hidden `<Activity>`, which reruns effects on every
  // switch back to the tool, so the ref keeps this to one event per mount
  const hasLoggedNavigation = useRef(false)
  useEffect(() => {
    if (enabled && !hasLoggedNavigation.current) {
      hasLoggedNavigation.current = true
      telemetry.log(NavigatedToScheduledPublishingTool)
    }
  }, [enabled, telemetry])

  const lastScheduleState = useRef<ScheduleState | undefined>(undefined)

  const scheduleState = getScheduleStateFromRouterState(router.state.state)
  const selectedDate = getSelectedDateFromRouterState(router.state.date)

  //Store last active schedule state
  useEffect(() => {
    if (scheduleState) {
      lastScheduleState.current = scheduleState
    }
  }, [scheduleState])

  // Default to first filter type ('upcoming') if no existing schedule state or
  // selected date can be inferred from current route.
  useFallbackNavigation(router, scheduleState, selectedDate)
  const timeZoneScope = SCHEDULED_PUBLISHING_TIME_ZONE_SCOPE
  const {formatDateTz, timeZone} = useTimeZone(timeZoneScope)

  const schedulesContext = useMemo(
    () => ({
      schedules,
      scheduleState,
      selectedDate,
    }),
    [schedules, scheduleState, selectedDate],
  )

  const handleClearDate = () => {
    router.navigate({state: lastScheduleState?.current || SCHEDULE_FILTERS[0]})
  }

  const handleSelectDate = (date?: Date) => {
    if (date) {
      router.navigate({date: formatDateTz({date, format: DATE_SLUG_FORMAT})})
    } else {
      router.navigate({state: lastScheduleState?.current || SCHEDULE_FILTERS[0]})
    }
  }

  if (!enabled) {
    if (scheduledPublishing.__internal__workspaceEnabled) {
      return (
        <Container size={1} paddingTop={4}>
          <Box paddingTop={4} paddingX={4}>
            <ErrorCallout
              description="Something went wrong loading permissions, please try again."
              title="Permissions check failed"
            />
          </Box>
        </Container>
      )
    }
    // This is for the case users lands in the tool rout without having the feature enabled.
    return (
      <Container size={1} paddingTop={4}>
        <Box paddingTop={4} paddingX={4}>
          <InfoCallout />
        </Box>
      </Container>
    )
  }

  return (
    <SchedulesProvider value={schedulesContext}>
      <Flex flexDirection="column" height="100%" flexBasis="0%" flexGrow={1} overflow="hidden">
        <Flex flexBasis="0%" flexGrow={1} height="100%">
          {/* LHS Column */}
          <Column
            display={['none', null, null, 'flex']}
            style={{
              position: 'sticky',
              top: 0,
              width: '350px',
            }}
          >
            <ToolCalendar
              onSelect={handleSelectDate}
              timeZoneScope={timeZoneScope}
              selectedDate={selectedDate}
            />
          </Column>
          {/* RHS Column */}
          <Column flexBasis="0%" flexGrow={1} overflow="hidden">
            <ScheduledDraftsBanner />
            <TimeZoneButtonElementQuery
              style={{
                // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
                background: theme.color.card.enabled.bg,
                position: 'sticky',
                top: 0,
                zIndex: 1,
              }}
            >
              {/* Header */}
              <Flex
                alignItems="center"
                paddingLeft={4}
                paddingRight={3}
                style={{
                  borderBottom: '1px solid var(--card-border-color)',
                  minHeight: `${TOOL_HEADER_HEIGHT}px`,
                }}
              >
                <Flex
                  alignItems="center"
                  flexBasis="0%"
                  flexGrow={1}
                  justifyContent="space-between"
                >
                  {/* Filters */}
                  <ScheduleFilters onClearDate={handleClearDate} selectedDate={selectedDate} />

                  {/* Time zone select + context menu */}
                  <Flex alignItems="center" gap={1}>
                    <TimeZoneButton
                      tooltipContent={t('time-zone.time-zone-tooltip-content-releases', {
                        alternativeName: timeZone.alternativeName,
                        offset: timeZone.offset,
                      })}
                      timeZoneScope={timeZoneScope}
                      useElementQueries
                    />
                    <SchedulesContextMenu />
                  </Flex>
                </Flex>
              </Flex>
            </TimeZoneButtonElementQuery>
            <Flex flexDirection="column" flexBasis="0%" flexGrow={1}>
              {/* Error */}
              {error && (
                <Box paddingTop={4} paddingX={4}>
                  <ErrorCallout
                    description="More information in the developer console."
                    title="Something went wrong, unable to retrieve schedules."
                  />
                </Box>
              )}

              <Box flexBasis="0%" flexGrow={1} overflow="auto">
                {isInitialLoading ? (
                  <Box padding={4}>
                    <Text muted as="div" trim={true}>
                      Loading...
                    </Text>
                  </Box>
                ) : (
                  // Loaded schedules
                  <Schedules />
                )}
              </Box>
            </Flex>
          </Column>
        </Flex>
      </Flex>
    </SchedulesProvider>
  )
}

function useFallbackNavigation(
  router: RouterContextValue,
  filter?: ScheduleState,
  selectedDate?: Date,
) {
  useEffect(() => {
    if (!filter && !selectedDate) {
      router.navigate({state: SCHEDULE_FILTERS[0]}, {replace: true})
    }
  }, [selectedDate, router, filter])
}
