import {Text} from '@astryxdesign/core/Text'
import * as stylex from '@stylexjs/stylex'
import {isPast} from 'date-fns/isPast'
import {useCallback} from 'react'

import {StudioCard} from '../../../../astryx'

const styles = stylex.create({
  muted: {
    color: 'var(--card-muted-fg-color)',
  },
})

interface CalendarDayProps {
  date: Date
  focused?: boolean
  onSelect: (date: Date) => void
  isCurrentMonth?: boolean
  isToday: boolean
  selected?: boolean
  isPastDisabled?: boolean
}

export function CalendarDay(props: CalendarDayProps) {
  const {date, focused, isCurrentMonth, isToday, onSelect, selected, isPastDisabled} = props

  const handleClick = useCallback(() => {
    onSelect(date)
  }, [date, onSelect])

  return (
    <div aria-selected={selected} data-ui="CalendarDay">
      <StudioCard
        aria-label={date.toDateString()}
        aria-pressed={selected}
        as="button"
        focusRing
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
          as="div"
          color="inherit"
          hasCapsize
          justify="center"
          type="supporting"
          weight={isCurrentMonth ? 'medium' : 'normal'}
          xstyle={!selected && !isCurrentMonth ? styles.muted : undefined}
        >
          {date.getDate()}
        </Text>
      </StudioCard>
    </div>
  )
}
