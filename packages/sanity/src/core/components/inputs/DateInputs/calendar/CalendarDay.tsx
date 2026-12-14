import {Text} from '@sanity/ui'
import {isPast} from 'date-fns/isPast'
import {useCallback} from 'react'

import {SelectableCard} from '../../../../../ui-components/selectableCard/SelectableCard'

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
      <SelectableCard
        aria-label={date.toDateString()}
        aria-pressed={selected}
        as="button"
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
      </SelectableCard>
    </div>
  )
}
