import {CalendarIcon} from '@sanity/icons/Calendar'
import {type KeyboardEvent, type ReactNode, useEffect, useState} from 'react'
import FocusLock from 'react-focus-lock'
import {
  DatePicker,
  getCalendarLabels,
} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy'
import {useTranslation} from 'sanity/i18n'
import {Box, Flex, IconButton} from '@sanity/ui'

import {cx} from '../../util/cx'
import * as styles from '../redesign.module.css'
import * as themeStyles from '../themeTokens.module.css'
import {VisionPopover} from '../VisionPopover'
import {VisionTooltip} from '../VisionTooltip'

/** The calendar shows and picks times in the local time zone; nothing stores a choice for it */
const TIME_ZONE_SCOPE = {type: 'input', id: 'vision.params'} as const

function toDate(value: unknown): Date | undefined {
  if (typeof value !== 'string' || value === '') return undefined
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? undefined : date
}

function PickerContent(props: {
  popover: HTMLDivElement | null
  onClose: () => void
  children: ReactNode
}) {
  const {popover, onClose, children} = props
  useEffect(() => {
    if (!popover) return undefined
    const handleMouseDown = (event: MouseEvent) => {
      if (event.target instanceof Node && !popover.contains(event.target)) onClose()
    }
    document.addEventListener('mousedown', handleMouseDown)
    return () => document.removeEventListener('mousedown', handleMouseDown)
  }, [onClose, popover])
  return <>{children}</>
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
  const [popover, setPopover] = useState<HTMLDivElement | null>(null)
  const close = () => setOpen(false)

  const button = (
    <VisionTooltip content={labels.tooltipText} placement="top">
      <IconButton
        aria-label={labels.ariaLabel}
        data-testid="vision-params-form-datetime-picker-button"
        disabled={disabled}
        icon={CalendarIcon}
        level="tertiary"
        onClick={() => setOpen(true)}
      />
    </VisionTooltip>
  )

  return (
    <Flex padding={1}>
      {open ? (
        // Rendered only while open, like the Studio's datetime input, so a closed picker keeps
        // nothing mounted. The params panel sits at the bottom of the tool, so the calendar
        // mostly opens above it, where the placement's fallbacks take it.
        <VisionPopover
          className={cx(styles.popoverScroll, themeStyles.themeTokens)}
          constrainSize
          content={
            <PickerContent onClose={close} popover={popover}>
              <Box
                onKeyDown={(event: KeyboardEvent<HTMLDivElement>) => {
                  // Closes the calendar alone: Escape would otherwise also close the dialog or
                  // popover the field sits in
                  if (event.key !== 'Escape') return
                  event.preventDefault()
                  event.stopPropagation()
                  close()
                }}
                overflow="auto"
              >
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
              </Box>
            </PickerContent>
          }
          open
          placement="bottom"
          ref={setPopover}
          referenceElement={input}
        >
          {button}
        </VisionPopover>
      ) : (
        button
      )}
    </Flex>
  )
}
