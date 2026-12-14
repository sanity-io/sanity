import {Text} from '@astryxdesign/core/Text'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {isSameDay} from 'date-fns/isSameDay'
import {isSameMonth} from 'date-fns/isSameMonth'

import {useCurrentLocale} from '../../../../i18n/hooks/useLocale'
import {CalendarDay} from './CalendarDay'
import {useWeeksOfMonth} from './utils'

const styles = stylex.create({
  grid: {
    display: 'grid',
    gap: primitives['--sanity-space-1'],
    gridTemplateColumns: 'repeat(7, minmax(44px, 46px))',
  },
  weekday: {
    paddingBlock: primitives['--sanity-space-2'],
  },
})

interface CalendarMonthProps {
  date: Date
  focused?: Date
  selected?: Date
  onSelect: (date: Date) => void
  hidden?: boolean
  isPastDisabled?: boolean
  weekDayNames: [
    mon: string,
    tue: string,
    wed: string,
    thu: string,
    fri: string,
    sat: string,
    sun: string,
  ]
}

export function CalendarMonth(props: CalendarMonthProps) {
  const {
    weekInfo: {firstDay: weekStartDay},
  } = useCurrentLocale()

  let weekDayNames: Array<string> = props.weekDayNames
  if (weekStartDay === 7) {
    weekDayNames = [props.weekDayNames[6], ...props.weekDayNames.slice(0, 6)]
  } else if (weekStartDay === 6) {
    weekDayNames = [...props.weekDayNames.slice(5), ...props.weekDayNames.slice(0, 5)]
  }

  return (
    <div aria-hidden={props.hidden || false} data-ui="CalendarMonth">
      <div {...stylex.props(styles.grid)}>
        {weekDayNames.map((weekday) => (
          <div key={weekday} {...stylex.props(styles.weekday)}>
            <Text as="div" color="inherit" hasCapsize justify="center" type="label">
              {weekday}
            </Text>
          </div>
        ))}

        {useWeeksOfMonth(props.date).map((week, weekIdx) =>
          week.days.map((date, dayIdx) => {
            const focused = props.focused && isSameDay(date, props.focused)
            const selected = props.selected && isSameDay(date, props.selected)
            const isToday = isSameDay(date, new Date())
            const isCurrentMonth = props.focused && isSameMonth(date, props.focused)

            return (
              <CalendarDay
                key={`${weekIdx}-${dayIdx}`}
                date={date}
                focused={focused}
                isCurrentMonth={isCurrentMonth}
                isToday={isToday}
                onSelect={props.onSelect}
                selected={selected}
                isPastDisabled={props.isPastDisabled}
              />
            )
          }),
        )}
      </div>
    </div>
  )
}
