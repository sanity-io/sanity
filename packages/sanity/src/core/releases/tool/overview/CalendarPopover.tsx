import {FilterIcon} from '@sanity/icons/Filter'
import * as stylex from '@stylexjs/stylex'
import {type ReactNode, useRef, useState} from 'react'

import {Button} from '../../../../ui-components/button/Button'
import {Dialog} from '../../../../ui-components/dialog/Dialog'
import {Popover} from '../../../../ui-components/popover/Popover'
import {Tooltip} from '../../../../ui-components/tooltip/Tooltip'
import {useClickOutsideEvent} from '../../../astryx'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {releasesLocaleNamespace} from '../../i18n'

const styles = stylex.create({
  button: {borderRadius: '9999px'},
})

export function CalendarPopover({content, asDialog}: {content: ReactNode; asDialog?: boolean}) {
  const buttonRef = useRef<HTMLButtonElement | null>(null)
  const popoverRef = useRef<HTMLDivElement | null>(null)
  const [isCalendarOpen, setIsCalendarOpen] = useState(false)
  const {t} = useTranslation(releasesLocaleNamespace)

  useClickOutsideEvent(
    () => {
      if (!asDialog) setIsCalendarOpen(false)
    },
    () => [buttonRef.current, popoverRef.current],
  )

  const triggerButton = (
    <Tooltip content={t('overview.calendar.tooltip')}>
      <Button
        className={stylex.props(styles.button).className}
        icon={FilterIcon}
        mode="bleed"
        name="calendar"
        selected={isCalendarOpen}
        onClick={() => setIsCalendarOpen((prev) => !prev)}
        ref={buttonRef}
        tooltipProps={null}
      />
    </Tooltip>
  )

  if (asDialog) {
    return (
      <>
        {triggerButton}
        {isCalendarOpen && (
          <Dialog
            id="calendar-filter-dialog"
            header={t('overview.calendar.tooltip')}
            onClose={() => setIsCalendarOpen(false)}
            onClickOutside={() => setIsCalendarOpen(false)}
            width={1}
            padding={false}
          >
            {content}
          </Dialog>
        )}
      </>
    )
  }

  return (
    <Popover content={content} placement="bottom" open={isCalendarOpen} ref={popoverRef}>
      {triggerButton}
    </Popover>
  )
}
