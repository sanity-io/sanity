import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {type PortableTextBlock} from '@sanity/types'
import noop from 'lodash-es/noop.js'
import {type ObservablePromise} from 'react-rx'
import {
  DocumentLimitUpsellContext,
  type DocumentLimitUpsellContextValue,
  ReleasesUpsellContext,
  SingleDocReleaseEnabledContext,
  type SingleDocReleaseEnabledContextValue,
  SingleDocReleaseUpsellContext,
  type SingleDocReleaseUpsellContextValue,
  TasksUpsellContext,
} from 'sanity/_singletons'

import {StudioCard} from '../../../astryx'
import {DocumentLimitsUpsellPanel} from '../../../limits/context/documents/DocumentLimitsUpsellPanel'
import {type ReleasesUpsellContextValue} from '../../../releases/contexts/upsell/types'
import {SchedulesUpsell} from '../../../releases/tool/overview/SchedulesUpsell'
import {TasksUpsellPanel} from '../../../tasks/components/upsell/TasksUpsellPanel'
import {type TasksUpsellContextValue} from '../../../tasks/context/upsell/types'
import {type UpsellData, type UpsellDataResult} from '../types'

function upsellData(id: string, title: string, body: string): UpsellData {
  const descriptionText: PortableTextBlock[] = [
    {
      _type: 'block',
      _key: `${id}-title`,
      style: 'h2',
      children: [{_type: 'span', _key: `${id}-title-span`, marks: [], text: title}],
      markDefs: [],
    },
    {
      _type: 'block',
      _key: `${id}-body`,
      style: 'normal',
      children: [{_type: 'span', _key: `${id}-body-span`, marks: [], text: body}],
      markDefs: [],
    },
  ]

  return {
    _createdAt: '2024-01-01T00:00:00.000Z',
    _id: id,
    _rev: '1',
    _type: 'upsell',
    _updatedAt: '2024-01-01T00:00:00.000Z',
    ctaButton: {text: 'Upgrade plan', url: 'https://www.sanity.io/pricing'},
    descriptionText,
    id,
    image: null,
    secondaryButton: {text: 'Learn more', url: 'https://www.sanity.io/docs'},
  }
}

// What a provider's promise reads as once its request has answered. Settled
// in place so `use()` returns synchronously and no host ever suspends.
function settled(id: string, title: string, body: string): ObservablePromise<UpsellDataResult> {
  const value: UpsellDataResult = {upsellData: upsellData(id, title, body), hasError: false}
  return Object.assign(Promise.resolve(value), {status: 'fulfilled' as const, value})
}

const TELEMETRY_LOGS = {
  dialogSecondaryClicked: noop,
  dialogPrimaryClicked: noop,
  panelViewed: noop,
  panelDismissed: noop,
  panelPrimaryClicked: noop,
  panelSecondaryClicked: noop,
}

const TASKS: TasksUpsellContextValue = {
  upsellDialogOpen: false,
  handleOpenDialog: noop,
  handleClose: noop,
  upsellDataPromise: settled(
    'upsell-tasks',
    'Unlock Tasks',
    'Assign work, track progress and discuss documents without leaving the Studio.',
  ),
  requestUpsellData: noop,
  telemetryLogs: TELEMETRY_LOGS,
}

const DOCUMENT_LIMIT: DocumentLimitUpsellContextValue = {
  upsellDialogOpen: false,
  handleOpenDialog: noop,
  handleClose: noop,
  upsellDataPromise: settled(
    'upsell-document-limit',
    'Document limit reached',
    'This dataset has reached the document limit of your plan. Upgrade to keep creating content.',
  ),
  requestUpsellData: noop,
  telemetryLogs: TELEMETRY_LOGS,
}

// Only shown when the upsell content cannot be loaded; the settled promise
// above always can, so this never paints.
const DOCUMENT_LIMIT_ERROR = new Error('Document limit exceeded')

const RELEASES: ReleasesUpsellContextValue = {
  mode: 'upsell',
  upsellDialogOpen: false,
  upsellDataPromise: settled(
    'upsell-releases',
    'Unlock content releases',
    'Schedule and publish groups of documents together.',
  ),
  guardWithReleaseLimitUpsell: async () => undefined,
  onReleaseLimitReached: noop,
  handleOpenDialog: noop,
  requestUpsellData: noop,
  telemetryLogs: TELEMETRY_LOGS,
}

const SCHEDULED_DRAFTS_ENABLED: SingleDocReleaseEnabledContextValue = {
  enabled: true,
  mode: 'upsell',
}

const SCHEDULED_DRAFTS: SingleDocReleaseUpsellContextValue = {
  upsellDialogOpen: false,
  handleOpenDialog: noop,
  handleClose: noop,
  upsellDataPromise: settled(
    'upsell-scheduled-drafts',
    'Unlock scheduled drafts',
    'Pick a date and time and let the Studio publish the draft for you.',
  ),
  requestUpsellData: noop,
  telemetryLogs: TELEMETRY_LOGS,
}

const FULL_HEIGHT_FRAME = {height: 360}
const OVERVIEW_FRAME = {height: 520}

/**
 * Chromatic sentinel for the production hosts of `UpsellPanel` after the
 * `@sanity/ui` to `ui5` Container migration (`width` became `size`). Each
 * host is the Container that decides how wide the panel paints: the tasks
 * sidebar panel (Container 1 with a bottom margin), the document-limit error
 * screen (Container 0 centered in a full-height Flex) and the releases
 * overview empty state for both cardinality views (a `styled(Container)`
 * that overrides the width to `auto` and adds `flex-shrink: 0` under the
 * release illustration). Frames mirror the sidebar column, the document pane
 * and the overview column so the Flex centering has room to act. Context
 * values are static fixtures whose upsell promises are already settled and
 * whose telemetry is a no-op, so nothing is fetched, no host suspends and no
 * dialog mounts.
 */
export function UpsellPanelHostsStory() {
  return (
    <StudioCard padding={4}>
      <VStack gap={8}>
        <VStack gap={2}>
          <Text color="secondary" type="supporting" weight="medium">
            tasks sidebar
          </Text>
          <TasksUpsellContext.Provider value={TASKS}>
            <VStack paddingBlockStart={5} paddingBlockEnd={3} paddingInline={5}>
              <TasksUpsellPanel />
            </VStack>
          </TasksUpsellContext.Provider>
        </VStack>
        <VStack gap={2}>
          <Text color="secondary" type="supporting" weight="medium">
            document limit reached
          </Text>
          <DocumentLimitUpsellContext.Provider value={DOCUMENT_LIMIT}>
            <div style={FULL_HEIGHT_FRAME}>
              <DocumentLimitsUpsellPanel error={DOCUMENT_LIMIT_ERROR} onReset={noop} />
            </div>
          </DocumentLimitUpsellContext.Provider>
        </VStack>
        <VStack gap={2}>
          <Text color="secondary" type="supporting" weight="medium">
            releases overview, releases view
          </Text>
          <ReleasesUpsellContext.Provider value={RELEASES}>
            <VStack style={OVERVIEW_FRAME}>
              <SchedulesUpsell cardinalityView="releases" />
            </VStack>
          </ReleasesUpsellContext.Provider>
        </VStack>
        <VStack gap={2}>
          <Text color="secondary" type="supporting" weight="medium">
            releases overview, scheduled drafts view
          </Text>
          <SingleDocReleaseEnabledContext.Provider value={SCHEDULED_DRAFTS_ENABLED}>
            <SingleDocReleaseUpsellContext.Provider value={SCHEDULED_DRAFTS}>
              <VStack style={OVERVIEW_FRAME}>
                <SchedulesUpsell cardinalityView="drafts" />
              </VStack>
            </SingleDocReleaseUpsellContext.Provider>
          </SingleDocReleaseEnabledContext.Provider>
        </VStack>
      </VStack>
    </StudioCard>
  )
}
