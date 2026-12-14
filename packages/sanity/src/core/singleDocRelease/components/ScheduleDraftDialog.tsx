import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import * as stylex from '@stylexjs/stylex'
import {format} from 'date-fns/format'
import {isBefore} from 'date-fns/isBefore'
import {isValid} from 'date-fns/isValid'
import {parse} from 'date-fns/parse'
import {startOfMinute} from 'date-fns/startOfMinute'
import {useCallback, useMemo, useState} from 'react'

import {Dialog} from '../../../ui-components/dialog/Dialog'
import {StudioCard} from '../../astryx'
import {MONTH_PICKER_VARIANT} from '../../components/inputs/DateInputs/calendar/Calendar'
import {type CalendarLabels} from '../../components/inputs/DateInputs/calendar/types'
import {DateTimeInput} from '../../components/inputs/DateInputs/DateTimeInput'
import {TextWithTone} from '../../components/textWithTone/TextWithTone'
import {getCalendarLabels} from '../../form/inputs/DateInputs/utils'
import {useTimeZone} from '../../hooks/useTimeZone'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {CONTENT_RELEASES_TIME_ZONE_SCOPE} from '../../studio/constants'

const layout = stylex.create({
  marginBottom4: {marginBottom: 4},
})

interface ScheduleDraftDialogProps {
  onClose: () => void
  onSchedule: (publishAt: Date) => void
  loading?: boolean
  initialDate?: Date | string
}

export function ScheduleDraftDialog(props: ScheduleDraftDialogProps): React.JSX.Element {
  const {onClose, onSchedule, loading = false, initialDate} = props
  const {t} = useTranslation()

  const [publishAt, setPublishAt] = useState<Date | undefined>(
    () => new Date(initialDate || new Date()),
  )

  const {utcToCurrentZoneDate, zoneDateToUtc} = useTimeZone(CONTENT_RELEASES_TIME_ZONE_SCOPE)

  const timeZoneAdjustedPublishAt = publishAt ? utcToCurrentZoneDate(publishAt) : undefined

  const calendarLabels: CalendarLabels = useMemo(() => getCalendarLabels(t), [t])

  const isScheduledDateInPast = useCallback(() => {
    if (!publishAt) return true
    return isBefore(zoneDateToUtc(publishAt), new Date())
  }, [publishAt, zoneDateToUtc])

  const handleDateTimeChange = useCallback(
    (date: Date | null) => {
      if (!date) return
      setPublishAt(zoneDateToUtc(startOfMinute(date)))
    },
    [zoneDateToUtc],
  )

  const handleInputChange = useCallback(
    (event: React.FocusEvent<HTMLInputElement>) => {
      const date = event.currentTarget.value
      const parsedDate = zoneDateToUtc(parse(date, 'PP HH:mm', new Date()))

      if (isValid(parsedDate)) {
        setPublishAt(parsedDate)
      }
    },
    [zoneDateToUtc],
  )

  const handleConfirmSchedule = useCallback(async () => {
    if (!publishAt || isScheduledDateInPast()) return
    onSchedule(publishAt)
  }, [publishAt, isScheduledDateInPast, onSchedule])

  const _isScheduledDateInPast = isScheduledDateInPast()

  return (
    <Dialog
      id="schedule-draft-dialog"
      header={t('schedule-publish-dialog.header')}
      onClose={loading ? undefined : onClose}
      width={0}
      padding={false}
      footer={{
        confirmButton: {
          text: t('schedule-publish-dialog.confirm'),
          tone: 'primary',
          onClick: handleConfirmSchedule,
          loading: loading,
          disabled: _isScheduledDateInPast || loading || !publishAt,
        },
        cancelButton: {
          disabled: loading,
        },
      }}
    >
      <VStack gap={5} paddingInline={5} paddingBlockStart={1} paddingBlockEnd={5}>
        <Text as="div" hasCapsize type="supporting" color="secondary">
          {t('schedule-publish-dialog.description')}
        </Text>

        <label>
          <VStack gap={3}>
            <Text as="div" hasCapsize type="supporting" weight="semibold">
              {t('release.schedule-dialog.select-publish-date-label')}
            </Text>
            <DateTimeInput
              selectTime
              monthPickerVariant={MONTH_PICKER_VARIANT.carousel}
              onChange={handleDateTimeChange}
              onInputChange={handleInputChange}
              value={timeZoneAdjustedPublishAt}
              calendarLabels={calendarLabels}
              inputValue={
                timeZoneAdjustedPublishAt ? format(timeZoneAdjustedPublishAt, 'PP HH:mm') : ''
              }
              constrainSize={false}
              isPastDisabled
              showTimeZone
              timeZoneScope={CONTENT_RELEASES_TIME_ZONE_SCOPE}
            />
          </VStack>
        </label>

        {_isScheduledDateInPast && (
          <StudioCard
            padding={2}
            radius={2}
            shadow={1}
            tone="critical"
            xstyle={layout.marginBottom4}
          >
            <TextWithTone tone="critical" size={1}>
              {t('release.schedule-dialog.publish-date-in-past-warning')}
            </TextWithTone>
          </StudioCard>
        )}
      </VStack>
    </Dialog>
  )
}
