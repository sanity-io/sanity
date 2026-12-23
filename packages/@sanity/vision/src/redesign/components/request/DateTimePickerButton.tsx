import {CalendarIcon} from '@sanity/icons/Calendar'
import {PortalProvider} from '@sanity/ui'
import {type KeyboardEvent, useId, useState} from 'react'
import {flushSync} from 'react-dom'
import FocusLock from 'react-focus-lock'
import {
  DatePicker,
  getCalendarLabels,
} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy'
import {useTranslation} from 'sanity/i18n'
import {Box, Flex, IconButton, Popover} from 'ui5'

import {cx} from '../../util/cx'
import * as styles from '../redesign.module.css'
import * as themeStyles from '../themeTokens.module.css'
import {VisionTooltip} from '../VisionTooltip'

/** The calendar shows and picks times in the local time zone; nothing stores a choice for it */
const TIME_ZONE_SCOPE = {type: 'input', id: 'vision.params'} as const

function toDate(value: unknown): Date | undefined {
  if (typeof value !== 'string' || value === '') return undefined
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? undefined : date
}

export interface DateTimePickerButtonProps {
  /** The text input the calendar button sits in, which gets focus back when the calendar closes */
  input: HTMLInputElement | null
  value: unknown
  disabled: boolean
  /** Called with the picked date and time as an ISO 8601 string */
  onChange: (value: string) => void
}

/**
 * The calendar button of a date and time param, with the Studio's date-time picker (and its
 * "Set to current time" shortcut) in a popover, like the suffix of the Studio's datetime input.
 * The text input stays editable, so any value can still be typed. The popover closes on Escape
 * and on a click outside it.
 */
export function DateTimePickerButton(props: DateTimePickerButtonProps) {
  const {input, value, disabled, onChange} = props
  const {t} = useTranslation()
  const labels = getCalendarLabels(t)
  const [open, setOpen] = useState(false)
  const popoverId = useId()
  const [popoverElement, setPopoverElement] = useState<HTMLDivElement | null>(null)

  const close = () => {
    const popover = document.getElementById(popoverId)
    if (!popover?.matches(':popover-open')) return
    popover.hidePopover()
    // Hiding gives focus back to the calendar button
    input?.focus()
    input?.select()
  }

  return (
    <Flex padding={1}>
      <Popover id={popoverId}>
        <Popover.Trigger>
          <VisionTooltip content={labels.tooltipText} disabled={open} placement="top">
            <IconButton
              aria-haspopup="dialog"
              aria-label={labels.ariaLabel}
              data-testid="vision-params-form-datetime-picker-button"
              disabled={disabled}
              icon={CalendarIcon}
              // oxlint-disable-next-line @sanity/i18n/no-attribute-string-literals -- button level, not user-facing copy
              level="tertiary"
            />
          </VisionTooltip>
        </Popover.Trigger>
        <Popover.Content
          className={cx(styles.popoverScroll, styles.datePickerPopover, themeStyles.themeTokens)}
          fullBleed
          ref={setPopoverElement}
          onKeyDown={(event: KeyboardEvent<HTMLDivElement>) => {
            if (event.key !== 'Escape' || event.defaultPrevented) return
            // Closed here, with the key cancelled: left to the browser, the same Escape can also
            // close the dialog the picker is in (seen in Chrome)
            event.preventDefault()
            event.stopPropagation()
            close()
          }}
          onBeforeToggle={(event) => {
            // React passes on the toggle events of any popover inside this one
            if (event.target !== event.currentTarget) return
            // The calendar is in place before the popover shows, so it opens at its size
            if (event.newState === 'open') flushSync(() => setOpen(true))
            else setOpen(false)
          }}
          // The params panel sits at the bottom of the tool: the calendar opens above the
          // button when there is no room under it
          placement="bottom-end"
        >
          {/* Mounted only while open, like the Studio's datetime input, so a closed picker keeps
              nothing mounted */}
          {open && (
            // No taller than the room the viewport leaves, so on a short tool pane the calendar
            // scrolls instead of running off the screen
            <Box overflow="auto" style={{maxHeight: 'calc(100dvh - 2 * var(--sui-space-2))'}}>
              {/* Temporary, until the Calendar of `sanity` moves its tooltips to Sanity UI 5. This
                  popover is in the top layer, above the portal the Sanity UI 4 tooltips of the
                  calendar open in, so they open in the popover instead. */}
              <PortalProvider element={popoverElement}>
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
                    selectTime
                    timeZoneScope={TIME_ZONE_SCOPE}
                    value={toDate(value)}
                  />
                </FocusLock>
              </PortalProvider>
            </Box>
          )}
        </Popover.Content>
      </Popover>
    </Flex>
  )
}
