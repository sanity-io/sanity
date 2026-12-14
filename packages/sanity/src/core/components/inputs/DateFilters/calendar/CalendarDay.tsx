import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {CloseIcon} from '@sanity/icons/Close'
import * as stylex from '@stylexjs/stylex'
import {isWeekend} from 'date-fns/isWeekend'
import {useCallback} from 'react'

import {StudioCard, type StudioCardTone} from '../../../../astryx'

const styles = stylex.create({
  card: {
    position: 'relative',
  },
  center: {
    display: 'flex',
    justifyContent: 'center',
  },
  closeIcon: {
    color: 'var(--card-icon-color)',
    margin: '-0.375rem',
  },
  date: {
    color: 'var(--card-fg-color)',
  },
  dimmed: {
    opacity: 0.35,
  },
})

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

  let tone: StudioCardTone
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
      <StudioCard
        aria-label={date.toDateString()}
        aria-pressed={selected}
        as="button"
        focusRing
        data-weekday
        data-focused={focused ? 'true' : ''}
        data-testid={isToday ? 'day-tile-today' : `day-tile-${date.getDate()}-${date.getMonth()}`}
        role="button"
        tabIndex={-1}
        onClick={handleClick}
        paddingX={3}
        paddingY={4}
        radius={2}
        selected={selected}
        tone={tone}
        disabled={disabled}
        xstyle={styles.card}
      >
        <div {...stylex.props(styles.center)}>
          {selected ? (
            <Icon icon={CloseIcon} size="sm" style={dateStyles} xstyle={styles.closeIcon} />
          ) : (
            <Text
              as="div"
              color="inherit"
              hasCapsize
              style={dateStyles}
              type="supporting"
              xstyle={[styles.date, !isCurrentMonth && styles.dimmed]}
            >
              {date.getDate()}
            </Text>
          )}
        </div>
      </StudioCard>
    </div>
  )
}
