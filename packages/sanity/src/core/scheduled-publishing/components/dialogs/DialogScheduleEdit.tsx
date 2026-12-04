import {Dialog} from '../../../../ui-components/dialog/Dialog'
import {type ScheduledPublishingSource} from '../../__telemetry__/scheduledPublishing.telemetry'
import {SCHEDULED_PUBLISHING_TIME_ZONE_SCOPE} from '../../constants'
import useScheduleForm from '../../hooks/useScheduleForm'
import useScheduleOperation from '../../hooks/useScheduleOperation'
import {type Schedule} from '../../types'
import {EditScheduleForm} from '../editScheduleForm/EditScheduleForm'
import DialogHeader from './DialogHeader'

export interface DialogScheduleEditProps {
  onClose: () => void
  schedule: Schedule
  source: ScheduledPublishingSource
}

const DialogScheduleEdit = (props: DialogScheduleEditProps) => {
  const {onClose, schedule, source} = props
  const timeZoneScope = SCHEDULED_PUBLISHING_TIME_ZONE_SCOPE

  const {updateSchedule} = useScheduleOperation(source)
  const {formData, isDirty, onFormChange} = useScheduleForm(schedule)

  // Callbacks
  const handleScheduleUpdate = async () => {
    if (!formData?.date) {
      return
    }
    // Update schedule then close self
    await updateSchedule({
      date: formData.date,
      scheduleId: schedule.id,
    })
    onClose()
  }

  return (
    <Dialog
      footer={{
        confirmButton: {
          text: 'Update',
          disabled: !isDirty,
          onClick: handleScheduleUpdate,
        },
      }}
      header={<DialogHeader timeZoneScope={timeZoneScope} title="Edit schedule" />}
      id="time-zone"
      onClose={onClose}
      width={1}
    >
      {/* oxlint-disable-next-line no-deprecated -- will fix in follow up PR */}
      <EditScheduleForm onChange={onFormChange} value={formData} />
    </Dialog>
  )
}

export default DialogScheduleEdit
