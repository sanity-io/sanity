import {semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {isAfter} from 'date-fns/isAfter'
import {isBefore} from 'date-fns/isBefore'
import {isSameDay} from 'date-fns/isSameDay'
import {isSameMonth} from 'date-fns/isSameMonth'
import {useCallback} from 'react'

import {Card, Text} from '../../../../../../../../../../../../kit'
import {useCalendar} from './contexts/useDatePicker'

interface CalendarDayProps {
  date: Date
  onSelect: (date: Date) => void
}

const styles = stylex.create({
  day: {
    position: 'relative',
  },
  focused: {
    zIndex: 1,
  },
  startDate: {
    borderBottomRightRadius: 0,
    borderTopRightRadius: 0,
  },
  endDate: {
    borderBottomLeftRadius: 0,
    borderTopLeftRadius: 0,
  },
  // The days between the start and the end of a range are tinted, as v4's primary card is
  withinRange: {
    '--card-bg-color': {
      'default': semantic['--sanity-color-surface-primary-bg'],
      ':hover': semantic['--sanity-color-selectable-primary-hovered-bg'],
      ':active': semantic['--sanity-color-selectable-primary-pressed-bg'],
    },
    'borderBottomLeftRadius': 0,
    'borderBottomRightRadius': 0,
    'borderTopLeftRadius': 0,
    'borderTopRightRadius': 0,
  },
  todayCircle: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  circle: {
    fill: 'none',
    stroke: 'var(--card-border-color)',
    strokeWidth: 3,
  },
})

export function CalendarDay({date, onSelect}: CalendarDayProps) {
  const handleClick = useCallback(() => {
    onSelect(date)
  }, [date, onSelect])

  const {date: selectedDate, endDate: selectedEndDate, focusedDate, selectRange} = useCalendar()

  const isSelected = selectedDate && isSameDay(date, selectedDate)
  const isStartDate = selectRange && selectedDate && isSameDay(date, selectedDate)
  const isEndDate = selectRange && selectedEndDate && isSameDay(date, selectedEndDate)

  const isCurrentMonth = isSameMonth(date, focusedDate)
  const isFocused = focusedDate && isSameDay(date, focusedDate)
  // oxlint-disable-next-line react/purity -- the today marker follows the current date
  const isToday = isSameDay(date, new Date())

  const isWithinRange =
    selectedDate &&
    selectedEndDate &&
    !isStartDate &&
    !isEndDate &&
    isAfter(date, selectedDate) &&
    isBefore(date, selectedEndDate)

  return (
    <Card
      __unstable_focusRing
      aria-label={date.toDateString()}
      aria-pressed={isSelected}
      as="button"
      data-end-date={isEndDate ? true : undefined}
      data-focused={isFocused ? 'true' : ''}
      data-ui="CalendarDay"
      aria-selected={isSelected}
      data-start-date={isStartDate ? true : undefined}
      data-within-range={isWithinRange ? true : undefined}
      onClick={handleClick}
      paddingX={3}
      paddingY={2}
      radius={2}
      role="button"
      selected={isSelected || isStartDate || isEndDate}
      tabIndex={-1}
      tone={isWithinRange ? 'primary' : 'default'}
      xstyle={[
        styles.day,
        isFocused && styles.focused,
        isStartDate && styles.startDate,
        isEndDate && styles.endDate,
        isWithinRange && styles.withinRange,
      ]}
    >
      {isToday && (
        <svg
          height="100%"
          preserveAspectRatio="xMidYMid meet"
          vectorEffect="non-scaling-stroke"
          viewBox="0 0 100 100"
          width="100%"
          {...stylex.props(styles.todayCircle)}
        >
          <circle cx="50" cy="50" r="40%" {...stylex.props(styles.circle)} />
        </svg>
      )}
      <Text
        align="center"
        muted={!isSelected && !isCurrentMonth}
        size={1}
        weight={isCurrentMonth ? 'medium' : 'regular'}
        as="div"
        trim={true}
        style={{color: `var(--card${!isSelected && !isCurrentMonth ? '-muted' : ''}-fg-color)`}}
      >
        {date.getDate()}
      </Text>
    </Card>
  )
}
