import {Text} from '@astryxdesign/core/Text'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {CalendarIcon} from '@sanity/icons/Calendar'
import * as stylex from '@stylexjs/stylex'
import {isPast} from 'date-fns/isPast'
import {
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type RefAttributes,
} from 'react'
import FocusLock from 'react-focus-lock'

import {Button} from '../../../../ui-components/button/Button'
import {Popover} from '../../../../ui-components/popover/Popover'
import {LayerProvider, StudioCard, useClickOutsideEvent, useLayer} from '../../../astryx'
import useDialogTimeZone from '../../../hooks/useDialogTimeZone'
import {type TimeZoneScope, useTimeZone} from '../../../hooks/useTimeZone'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {type CalendarProps} from './calendar/Calendar'
import {type CalendarLabels} from './calendar/types'
import {DatePicker} from './DatePicker'
import {LazyTextInput} from './LazyTextInput'

export interface DateTimeInputProps {
  customValidity?: string
  id?: string
  inputValue?: string
  onChange: (date: Date | null) => void
  onInputChange?: (event: FocusEvent<HTMLInputElement>) => void
  placeholder?: string
  readOnly?: boolean
  selectTime?: boolean
  timeStep?: number
  value?: Date
  calendarLabels: CalendarLabels
  constrainSize?: boolean
  monthPickerVariant?: CalendarProps['monthPickerVariant']
  padding?: CalendarProps['padding']
  disableInput?: boolean
  isPastDisabled?: boolean
  showTimeZone?: boolean
  timeZoneScope: TimeZoneScope
}

const styles = stylex.create({
  suffix: {
    display: 'flex',
    padding: 5,
  },
  scroller: {
    overflow: 'auto',
  },
  warning: {
    margin: primitives['--sanity-space-1'],
  },
})

function DatePickerPopoverContent({
  popoverRef,
  onClose,
  children,
}: {
  popoverRef: {current: HTMLDivElement | null}
  onClose: () => void
  children: ReactNode
}) {
  const {isTopLayer} = useLayer()
  useClickOutsideEvent(isTopLayer && onClose, () => [popoverRef.current])

  return <>{children}</>
}

export function DateTimeInput(props: DateTimeInputProps & RefAttributes<HTMLInputElement>) {
  const {
    ref: forwardedRef,
    value,
    inputValue,
    onInputChange,
    onChange,
    selectTime,
    timeStep,
    calendarLabels,
    readOnly,
    constrainSize = true,
    monthPickerVariant,
    customValidity,
    padding,
    disableInput,
    isPastDisabled,
    showTimeZone = false,
    timeZoneScope,
    ...rest
  } = props
  const {t} = useTranslation()
  const popoverRef = useRef<HTMLDivElement | null>(null)
  const ref = useRef<HTMLInputElement | null>(null)
  const buttonRef = useRef(null)
  const {zoneDateToUtc} = useTimeZone(timeZoneScope)
  const {
    DialogTimeZone,
    dialogProps,
    dialogTimeZoneShow,
    hide: dialogTimeZoneHide,
  } = useDialogTimeZone(timeZoneScope)

  const [referenceElement, setReferenceElement] = useState<HTMLInputElement | null>(null)

  useImperativeHandle<HTMLInputElement | null, HTMLInputElement | null>(
    forwardedRef,
    () => ref.current,
  )

  /**
   * Setting referenceElement in effect makes sure it's up to date after the initial render
   * cycle - avoiding referenceElement used byPopover from being out of sync with render state
   */
  useEffect(() => setReferenceElement(ref.current), [])

  const [isPickerOpen, setPickerOpen] = useState(false)
  const handleClose = useCallback(() => setPickerOpen(false), [])

  const handleDeactivation = useCallback(() => {
    ref.current?.focus()
    ref.current?.select()
  }, [])

  const handleKeyUp = useCallback((e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      setPickerOpen(false)
    }
  }, [])

  const handleClick = useCallback(() => setPickerOpen(true), [])

  // The popover must close before the timezone dialog opens because
  // react-focus-lock (used by the popover) and Dialog's tab-sentinel focus
  // trapping are incompatible when both are mounted simultaneously -
  // react-focus-lock intercepts focus and pulls it back into the popover,
  // breaking keyboard navigation in the dialog.
  const handleTimeZoneOpen = useCallback(() => {
    setPickerOpen(false)
    dialogTimeZoneShow()
  }, [dialogTimeZoneShow])

  const handleTimeZoneClose = useCallback(() => {
    dialogTimeZoneHide()
    setPickerOpen(true)
  }, [dialogTimeZoneHide])

  const isDateInPastWarningShown = useMemo(
    () => inputValue && isPastDisabled && isPast(zoneDateToUtc(new Date(inputValue))),
    [inputValue, isPastDisabled, zoneDateToUtc],
  )

  const suffix = readOnly ? null : (
    <div {...stylex.props(styles.suffix)}>
      <Button
        disabled={readOnly}
        aria-label={calendarLabels.ariaLabel}
        ref={buttonRef}
        icon={CalendarIcon}
        mode="bleed"
        onClick={handleClick}
        style={{display: 'block'}}
        data-testid="select-date-button"
        tooltipProps={{content: calendarLabels.tooltipText}}
      />
    </div>
  )

  return (
    <>
      <LazyTextInput
        ref={ref}
        data-testid="date-input"
        {...rest}
        readOnly={disableInput || readOnly}
        value={inputValue}
        onChange={onInputChange}
        customValidity={customValidity}
        suffix={
          isPickerOpen ? (
            // Note: we're conditionally inserting the popover here due to an
            // issue with popovers rendering incorrectly on subsequent renders
            // see https://github.com/sanity-io/design/issues/519
            <LayerProvider zOffset={1000}>
              <Popover
                constrainSize={constrainSize}
                data-testid="date-input-dialog"
                referenceElement={referenceElement}
                portal
                content={
                  <DatePickerPopoverContent popoverRef={popoverRef} onClose={handleClose}>
                    <div {...stylex.props(styles.scroller)}>
                      <FocusLock onDeactivation={handleDeactivation}>
                        {isDateInPastWarningShown && (
                          <StudioCard
                            padding={2}
                            radius={2}
                            shadow={1}
                            tone="critical"
                            xstyle={styles.warning}
                          >
                            <Text as="div" color="inherit" hasCapsize type="supporting">
                              {t('inputs.dateTime.past-date-warning')}
                            </Text>
                          </StudioCard>
                        )}
                        <DatePicker
                          monthPickerVariant={monthPickerVariant}
                          calendarLabels={calendarLabels}
                          selectTime={selectTime}
                          timeStep={timeStep}
                          onKeyUp={handleKeyUp}
                          value={value}
                          isPastDisabled={isPastDisabled}
                          onChange={onChange}
                          padding={padding}
                          showTimeZone={showTimeZone}
                          timeZoneScope={timeZoneScope}
                          onTimeZoneOpen={handleTimeZoneOpen}
                        />
                      </FocusLock>
                    </div>
                  </DatePickerPopoverContent>
                }
                open
                placement="bottom"
                ref={popoverRef}
              >
                <>{suffix}</>
              </Popover>
            </LayerProvider>
          ) : (
            suffix
          )
        }
      />
      {showTimeZone && DialogTimeZone && (
        <DialogTimeZone {...dialogProps} onClose={handleTimeZoneClose} />
      )}
    </>
  )
}
