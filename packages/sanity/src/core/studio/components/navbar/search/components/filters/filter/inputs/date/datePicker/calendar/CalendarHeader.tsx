import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {ChevronLeftIcon} from '@sanity/icons/ChevronLeft'
import {ChevronRightIcon} from '@sanity/icons/ChevronRight'
import * as stylex from '@stylexjs/stylex'
import upperFirst from 'lodash-es/upperFirst.js'
import {useCallback} from 'react'

import {Button} from '../../../../../../../../../../../../ui-components/button/Button'
import {useDateTimeFormat} from '../../../../../../../../../../../hooks/useDateTimeFormat'
import {useTranslation} from '../../../../../../../../../../../i18n/hooks/useTranslation'
import {useCalendar} from './contexts/useDatePicker'

const styles = stylex.create({
  root: {
    flexBasis: '0%',
    flexGrow: 1,
  },
  title: {
    paddingInlineStart: primitives['--sanity-space-2'],
  },
})

export function CalendarHeader(props: {
  moveFocusedDate: (by: number) => void
  onNowClick: () => void
}) {
  const {t} = useTranslation()
  const monthFormatter = useDateTimeFormat({month: 'long', year: 'numeric'})
  const {focusedDate} = useCalendar()

  const {moveFocusedDate, onNowClick} = props

  const handlePrevMonthClick = useCallback(() => moveFocusedDate(-1), [moveFocusedDate])

  const handleNextMonthClick = useCallback(() => moveFocusedDate(1), [moveFocusedDate])

  return (
    <HStack align="center" justify="between" xstyle={styles.root}>
      <div {...stylex.props(styles.title)}>
        {/* Technically not correct to simply uppercase first here, but simplifying for now */}
        <Text as="div" hasCapsize type="label">
          {upperFirst(monthFormatter.format(focusedDate))}
        </Text>
      </div>
      <HStack align="center">
        <Button
          aria-label={t('calendar.action.go-to-today-aria-label')}
          mode="bleed"
          onClick={onNowClick}
          text={t('calendar.action.go-to-today')}
        />
        <Button
          icon={ChevronLeftIcon}
          mode="bleed"
          onClick={handlePrevMonthClick}
          tooltipProps={{content: t('calendar.action.go-to-previous-month')}}
        />
        <Button
          icon={ChevronRightIcon}
          mode="bleed"
          onClick={handleNextMonthClick}
          tooltipProps={{content: t('calendar.action.go-to-next-month')}}
        />
      </HStack>
    </HStack>
  )
}
