import {defineEvent} from '@sanity/telemetry'

/**
 * Where a schedule operation was started: the schedule document action (and its dialog)
 * in a document pane, or the Schedules tool.
 */
export type ScheduledPublishingSource = 'document_action' | 'tool'

interface ScheduledPublishingSourceInfo {
  source: ScheduledPublishingSource
}

interface ScheduledPublishingScheduleDeletedInfo extends ScheduledPublishingSourceInfo {
  /** Number of schedules the API deleted */
  count: number
}

/** When a schedule is successfully created for a document */
export const ScheduledPublishingScheduleCreated = defineEvent<ScheduledPublishingSourceInfo>({
  name: 'Scheduled Publishing Schedule Created',
  version: 1,
  description: 'User created a schedule with the legacy Scheduled Publishing plugin',
})

/** When the execution time of an existing schedule is successfully changed */
export const ScheduledPublishingScheduleRescheduled = defineEvent<ScheduledPublishingSourceInfo>({
  name: 'Scheduled Publishing Schedule Rescheduled',
  version: 1,
  description: 'User changed the execution time of a legacy Scheduled Publishing schedule',
})

/** When one or more schedules are successfully deleted */
export const ScheduledPublishingScheduleDeleted =
  defineEvent<ScheduledPublishingScheduleDeletedInfo>({
    name: 'Scheduled Publishing Schedule Deleted',
    version: 1,
    description: 'User deleted one or more legacy Scheduled Publishing schedules',
  })

/** When a schedule is successfully published immediately with "Publish now" */
export const ScheduledPublishingSchedulePublishedNow = defineEvent<ScheduledPublishingSourceInfo>({
  name: 'Scheduled Publishing Schedule Published Now',
  version: 1,
  description: 'User published a legacy Scheduled Publishing schedule immediately',
})

/** When the legacy Scheduled Publishing tool is mounted with its schedules shown */
export const NavigatedToScheduledPublishingTool = defineEvent({
  name: 'Navigated to Scheduled Publishing Tool',
  version: 1,
  description: 'User opened the legacy Scheduled Publishing tool',
})
