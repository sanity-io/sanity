import {Text} from '@astryxdesign/core/Text'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {isSameDay} from 'date-fns/isSameDay'
import {isSameMonth} from 'date-fns/isSameMonth'

import {StudioCard} from '../../../../astryx'
import {type TimeZoneScope, useTimeZone} from '../../../../hooks/useTimeZone'
import {useCurrentLocale} from '../../../../i18n/hooks/useLocale'
import {getWeekDayNames, useWeeksOfMonth} from '../../DateInputs/calendar/utils'
import {CalendarDay as DefaultCalendarDay} from './CalendarDay'
import {type CalendarProps} from './CalendarFilter'

const styles = stylex.create({
  grid: {
    display: 'grid',
    gap: 1,
    gridTemplateColumns: 'repeat(7, 1fr)',
  },
  eyebrow: {
    letterSpacing: primitives['--sanity-font-label-1-letter-spacing'],
    textTransform: 'uppercase',
  },
})

interface CalendarMonthProps {
  date: Date
  focused?: Date
  selected?: Date
  onSelect: (date?: Date) => void
  hidden?: boolean
  renderCalendarDay?: CalendarProps['renderCalendarDay']
  disabled?: boolean
  timeZoneScope: TimeZoneScope
}

export function CalendarMonth(props: CalendarMonthProps) {
  const {date, renderCalendarDay, hidden, disabled, timeZoneScope} = props
  const {getCurrentZoneDate} = useTimeZone(timeZoneScope)
  const CalendarDay = renderCalendarDay || DefaultCalendarDay
  const weeksOfMonth = useWeeksOfMonth(date)
  const {
    weekInfo: {firstDay},
  } = useCurrentLocale()
  const weekDayNames = getWeekDayNames(firstDay)

  return (
    <div aria-hidden={hidden || false} data-ui="CalendarMonth">
      <div {...stylex.props(styles.grid)}>
        {/* Header */}
        {weekDayNames.map((weekday) => (
          <StudioCard key={weekday} paddingY={3}>
            <Text
              as="div"
              color="inherit"
              data-testid="calendar-weekday"
              hasCapsize
              justify="center"
              type="label"
              xstyle={styles.eyebrow}
            >
              {weekday.slice(0, 1)}
            </Text>
          </StudioCard>
        ))}

        {weeksOfMonth.map((week, weekIdx) =>
          week.days.map((dayDate, dayIdx) => {
            const focused = props.focused && isSameDay(dayDate, props.focused)
            const selected = props.selected && isSameDay(dayDate, props.selected)
            const isToday = isSameDay(dayDate, getCurrentZoneDate())
            const isCurrentMonth = isSameMonth(dayDate, props.focused || date)

            return (
              <CalendarDay
                key={`${weekIdx}-${dayIdx}`}
                date={dayDate}
                focused={focused}
                isCurrentMonth={isCurrentMonth}
                isToday={isToday}
                onSelect={props.onSelect}
                selected={selected}
                disabled={disabled}
              />
            )
          }),
        )}
      </div>
    </div>
  )
}
