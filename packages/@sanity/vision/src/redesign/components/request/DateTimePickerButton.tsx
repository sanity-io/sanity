import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {IconButton} from '@astryxdesign/core/IconButton'
import {Popover} from '@astryxdesign/core/Popover'
import {VStack} from '@astryxdesign/core/VStack'
import {CalendarIcon} from '@sanity/icons/Calendar'
import {type KeyboardEvent, useMemo, useState} from 'react'
import FocusLock from 'react-focus-lock'
import {
  DatePicker,
  getCalendarLabels,
} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy'
import {useTranslation} from 'sanity/i18n'

import {layoutStyles} from '../../../ui/layout'
import {VisionTooltip} from '../VisionTooltip'

/** The calendar shows and picks times in the local time zone; nothing stores a choice for it */
const TIME_ZONE_SCOPE = {type: 'input', id: 'vision.params'} as const

function toDate(value: unknown): Date | undefined {
  if (typeof value !== 'string' || value === '') return undefined
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? undefined : date
}

export interface DateTimePickerButtonProps {
  /** The text input the calendar opens under, and gives focus back to */
  input: HTMLInputElement | null
  value: unknown
  disabled: boolean
  /** Called with the picked date and time as an ISO 8601 string */
  onChange: (value: string) => void
}

/**
 * The calendar button of a date and time param, with the Studio's date-time picker (and its
 * "Set to current time" shortcut) in a popover, like the suffix of the Studio's datetime input.
 * The text input stays editable, so any value can still be typed.
 */
export function DateTimePickerButton(props: DateTimePickerButtonProps) {
  const {input, value, disabled, onChange} = props
  const {t} = useTranslation()
  const labels = getCalendarLabels(t)
  const [open, setOpen] = useState(false)
  const anchorRef = useMemo(() => ({current: input as HTMLElement}), [input])
  const close = () => setOpen(false)

  return (
    <HStack padding={1}>
      {/* The calendar is mounted only while open, like the Studio's datetime input */}
      <Popover
        alignment="start"
        anchorRef={anchorRef}
        content={
          open ? (
            <VStack xstyle={layoutStyles.overflowAuto}>
              <FocusLock
                onDeactivation={() => {
                  input?.focus()
                  input?.select()
                }}
              >
                <DatePicker
                  calendarLabels={labels}
                  data-testid="vision-params-form-datetime-picker"
                  onChange={(date) => onChange(date.toISOString())}
                  onKeyUp={(event: KeyboardEvent<HTMLDivElement>) => {
                    if (event.key === 'Escape') close()
                  }}
                  selectTime
                  timeZoneScope={TIME_ZONE_SCOPE}
                  value={toDate(value)}
                />
              </FocusLock>
            </VStack>
          ) : null
        }
        hasCloseButton={false}
        isOpen={open}
        label={labels.ariaLabel}
        onOpenChange={setOpen}
        padding={0}
        placement="below"
      />
      <VisionTooltip content={labels.tooltipText} placement="top">
        <IconButton
          label={labels.ariaLabel}
          variant="ghost"
          icon={<Icon icon={CalendarIcon} />}
          size="sm"
          data-testid="vision-params-form-datetime-picker-button"
          isDisabled={disabled}
          onClick={() => setOpen(true)}
        />
      </VisionTooltip>
    </HStack>
  )
}
