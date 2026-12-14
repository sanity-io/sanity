import {CloseIcon} from '@sanity/icons/Close'
import {Flex, Icon, Text} from '@sanity/ui'
import {isWeekend} from 'date-fns/isWeekend'
import {useCallback} from 'react'

import {SelectableCard} from '../../../../../ui-components/selectableCard/SelectableCard'
import {type CardTone} from '../../../../../ui-components/tones/tones'
import {calendarDay} from './CalendarDay.css'

export interface CalendarDayProps {
  date: Date // clock time
  focused?: boolean
  onSelect: (date?: Date) => void
  isCurrentMonth?: boolean
  isToday: boolean
  selected?: boolean
  dateStyles?: React.CSSProperties
  disabled?: boolean
}

export function CalendarDay(props: CalendarDayProps) {
  const {
    date,
    focused,
    isCurrentMonth,
    isToday,
    onSelect,
    selected,
    disabled,
    dateStyles = {},
  } = props

  const handleClick = useCallback(() => {
    if (selected) {
      onSelect(undefined)
    } else {
      onSelect(date)
    }
  }, [date, onSelect, selected])

  let tone: CardTone
  if (isToday || selected) {
    tone = 'primary'
  } else if (isWeekend(date)) {
    // tone = 'transparent'
    tone = 'default'
  } else {
    tone = 'default'
  }

  return (
    <div aria-selected={selected} data-ui="CalendarDay">
      <SelectableCard
        aria-label={date.toDateString()}
        aria-pressed={selected}
        as="button"
        __unstable_focusRing
        data-weekday
        data-focused={focused ? 'true' : ''}
        data-testid={isToday ? 'day-tile-today' : `day-tile-${date.getDate()}-${date.getMonth()}`}
        role="button"
        tabIndex={-1}
        onClick={handleClick}
        paddingX={3}
        paddingY={4}
        className={calendarDay}
        radius={2}
        selected={selected}
        tone={tone}
        disabled={disabled}
      >
        <Flex justifyContent="center">
          {selected ? (
            <Icon
              icon={CloseIcon}
              size={1}
              style={{
                margin: '-0.375rem',
                color: 'var(--card-icon-color)',
                ...dateStyles,
              }}
            />
          ) : (
            <Text
              size={1}
              style={{
                opacity: !isCurrentMonth ? 0.35 : 1,
                color: 'var(--card-fg-color)',
                ...dateStyles,
              }}
              as="div"
              trim={true}
            >
              {date.getDate()}
            </Text>
          )}
        </Flex>
      </SelectableCard>
    </div>
  )
}
