import {Text} from '@astryxdesign/core/Text'
import {semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {isAfter} from 'date-fns/isAfter'
import {isBefore} from 'date-fns/isBefore'
import {isSameDay} from 'date-fns/isSameDay'
import {isSameMonth} from 'date-fns/isSameMonth'
import {useCallback} from 'react'

import {StudioCard} from '../../../../../../../../../../../astryx'
import {useCalendar} from './contexts/useDatePicker'

const styles = stylex.create({
  card: {
    paddingInline: 0,
    position: 'relative',
  },
  focused: {
    zIndex: 1,
  },
  startDate: {
    borderEndEndRadius: 0,
    borderStartEndRadius: 0,
  },
  endDate: {
    borderEndStartRadius: 0,
    borderStartStartRadius: 0,
  },
  withinRange: {
    borderRadius: 0,
  },
  circle: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  circleStroke: {
    fill: 'none',
    stroke: semantic['--sanity-color-surface-default-border'],
    strokeWidth: 3,
  },
  fg: {
    color: 'var(--card-fg-color)',
  },
  mutedFg: {
    color: 'var(--card-muted-fg-color)',
  },
})

interface CalendarDayProps {
  date: Date
  onSelect: (date: Date) => void
}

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
    <StudioCard
      aria-label={date.toDateString()}
      aria-pressed={isSelected}
      as="button"
      data-end-date={isEndDate ? true : undefined}
      data-focused={isFocused ? 'true' : ''}
      data-ui="CalendarDay"
      aria-selected={isSelected}
      data-start-date={isStartDate ? true : undefined}
      data-within-range={isWithinRange ? true : undefined}
      focusRing
      onClick={handleClick}
      paddingX={3}
      paddingY={2}
      radius={2}
      role="button"
      selected={isSelected || isStartDate || isEndDate}
      tabIndex={-1}
      tone={isWithinRange ? 'primary' : 'default'}
      type="button"
      xstyle={[
        styles.card,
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
          {...stylex.props(styles.circle)}
        >
          <circle cx="50" cy="50" r="40%" {...stylex.props(styles.circleStroke)} />
        </svg>
      )}

      <Text
        as="div"
        hasCapsize
        justify="center"
        type={isCurrentMonth ? 'label' : 'supporting'}
        xstyle={!isSelected && !isCurrentMonth ? styles.mutedFg : styles.fg}
      >
        {date.getDate()}
      </Text>
    </StudioCard>
  )
}
