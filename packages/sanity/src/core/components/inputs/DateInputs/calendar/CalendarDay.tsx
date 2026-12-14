import * as stylex from '@stylexjs/stylex'
import {isPast} from 'date-fns/isPast'
import {useCallback} from 'react'

import {Card, Text} from '../../../../../kit'

interface CalendarDayProps {
  date: Date
  focused?: boolean
  onSelect: (date: Date) => void
  isCurrentMonth?: boolean
  isToday: boolean
  selected?: boolean
  isPastDisabled?: boolean
}

const styles = stylex.create({
  day: {
    display: 'block',
    width: '100%',
  },
})

export function CalendarDay(props: CalendarDayProps) {
  const {date, focused, isCurrentMonth, isToday, onSelect, selected, isPastDisabled} = props

  const handleClick = useCallback(() => {
    onSelect(date)
  }, [date, onSelect])

  return (
    <div aria-selected={selected} data-ui="CalendarDay">
      <Card
        aria-label={date.toDateString()}
        aria-pressed={selected}
        as="button"
        xstyle={styles.day}
        __unstable_focusRing
        data-weekday
        data-focused={focused ? 'true' : ''}
        role="button"
        tabIndex={-1}
        disabled={isPastDisabled && !isToday && isPast(date)}
        onClick={handleClick}
        padding={2}
        radius={2}
        selected={selected}
        tone={isToday || selected ? 'primary' : 'default'}
        data-testid={`calendar-day-${date.toDateString().replaceAll(' ', '-')}`}
      >
        <Text
          muted={!selected && !isCurrentMonth}
          size={1}
          style={{
            textAlign: 'center',
            color: `var(--card${!selected && !isCurrentMonth ? '-muted' : ''}-fg-color)`,
          }}
          weight={isCurrentMonth ? 'medium' : 'regular'}
          as="div"
          trim={true}
        >
          {date.getDate()}
        </Text>
      </Card>
    </div>
  )
}
