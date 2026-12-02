import {type ReleaseDocument} from '@sanity/client'
import {CalendarIcon} from '@sanity/icons/Calendar'
import {EditIcon} from '@sanity/icons/Edit'
import {PublishIcon} from '@sanity/icons/Publish'
import {TrashIcon} from '@sanity/icons/Trash'
import {type SchemaTypeDefinition} from '@sanity/types'
import {Card} from '@sanity/ui'
import {Text, VStack} from 'ui5'

import {TestWrapper} from '../../../../../../../test/browser/TestWrapper'
import {type UseScheduledDraftMenuActionsReturn} from '../../../../../singleDocRelease/hooks/useScheduledDraftMenuActions'
import {activeCardinalityOneRelease} from '../../../../__fixtures__/release.fixture'
import {ScheduledDraftContextMenu} from '../ScheduledDraftContextMenu'

const ARTICLE_SCHEMA: SchemaTypeDefinition[] = [
  {
    name: 'article',
    title: 'Article',
    type: 'document',
    fields: [{name: 'title', type: 'string'}],
  },
]

const NOOP = () => {}
const NOOP_ASYNC = () => Promise.resolve()

function scheduledDraftActions(
  disabled: {publish?: boolean; edit?: boolean; delete?: boolean} = {},
): UseScheduledDraftMenuActionsReturn {
  return {
    actions: {
      publishNow: {
        icon: PublishIcon,
        text: 'Publish now',
        tone: 'default',
        onClick: NOOP,
        disabled: Boolean(disabled.publish),
      },
      pauseToEdit: {
        icon: EditIcon,
        text: 'Pause to edit',
        tone: 'default',
        onClick: NOOP,
        disabled: Boolean(disabled.edit),
      },
      schedulePublish: {
        icon: CalendarIcon,
        text: 'Schedule publish',
        tone: 'default',
        onClick: NOOP,
        disabled: false,
      },
      deleteSchedule: {
        icon: TrashIcon,
        text: 'Delete schedule',
        tone: 'critical',
        onClick: NOOP,
        disabled: Boolean(disabled.delete),
      },
    },
    dialogs: null,
    isPerformingOperation: false,
    selectedAction: null,
    handleDialogClose: NOOP,
  }
}

const SHARED = {
  documentType: 'article',
  onCreateRelease: NOOP,
  onCopyToDrafts: NOOP_ASYNC,
  onCreateVersion: NOOP,
  hasCreatePermission: true,
  releases: [] as ReleaseDocument[],
  scheduledDraftMenuActions: scheduledDraftActions(),
}

const PANELS = [
  {
    label: 'publish, pause, copy and delete',
    props: {
      ...SHARED,
      bundleId: 'rScheduledDraft',
      showPublishNow: true,
      showEditSchedule: true,
      showDeleteSchedule: true,
    },
  },
  {
    label: 'paused scheduled draft, no pause to edit',
    props: {
      ...SHARED,
      bundleId: 'rCardinalityOne',
      release: activeCardinalityOneRelease,
      showPublishNow: true,
      showEditSchedule: true,
      showDeleteSchedule: true,
    },
  },
  {
    label: 'view scheduled drafts only',
    props: {
      ...SHARED,
      bundleId: 'published',
      showPublishNow: false,
      showEditSchedule: false,
      showDeleteSchedule: false,
    },
  },
  {
    label: 'delete schedule disabled',
    props: {
      ...SHARED,
      bundleId: 'published',
      scheduledDraftMenuActions: scheduledDraftActions({delete: true}),
      showPublishNow: false,
      showEditSchedule: false,
      showDeleteSchedule: true,
    },
  },
]

/**
 * Chromatic sentinel for the scheduled-draft document-header context menu:
 * Publish now, Pause to edit (hidden once a cardinality-one draft is paused),
 * View scheduled drafts, a closed Copy version to group, and the critical
 * Delete schedule row including the disabled state. Empty `releases` keeps
 * the copy-to flyout closed so relative dates never paint. Grid harness
 * for the co-located Storybook CSF file.
 */
export function ScheduledDraftContextMenuStory() {
  return (
    <TestWrapper schemaTypes={ARTICLE_SCHEMA} workspaceOptions={{releases: {enabled: true}}}>
      <Card padding={4} style={{maxWidth: 320}}>
        <VStack gap={4}>
          {PANELS.map(({label, props}) => (
            <VStack key={label} gap={2}>
              <Text muted size={1} weight="medium" as="div" trim={true}>
                {label}
              </Text>
              <Card padding={1} radius={2} shadow={2}>
                <ScheduledDraftContextMenu {...props} />
              </Card>
            </VStack>
          ))}
        </VStack>
      </Card>
    </TestWrapper>
  )
}
