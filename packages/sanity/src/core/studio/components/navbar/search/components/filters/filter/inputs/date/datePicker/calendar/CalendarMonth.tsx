import {Text} from '@astryxdesign/core/Text'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

import {useTranslation} from '../../../../../../../../../../../i18n/hooks/useTranslation'
import {CalendarDay} from './CalendarDay'
import {SHORT_WEEK_DAY_KEYS} from './constants'
import {useCalendar} from './contexts/useDatePicker'
import {useWeeksOfMonth} from './utils'

const styles = stylex.create({
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(7, minmax(44px, auto))',
    rowGap: primitives['--sanity-space-1'],
  },
  weekday: {
    paddingBlockEnd: primitives['--sanity-space-3'],
    paddingBlockStart: primitives['--sanity-space-2'],
  },
})

const WEEK_DAY_NAME_KEYS = {
  // Monday is start of the week
  1: SHORT_WEEK_DAY_KEYS,

  // Saturday is start of week
  6: [...SHORT_WEEK_DAY_KEYS.slice(5), ...SHORT_WEEK_DAY_KEYS.slice(0, 5)],

  // Sunday is start of the week
  7: [SHORT_WEEK_DAY_KEYS[6], ...SHORT_WEEK_DAY_KEYS.slice(0, 6)],
}

interface CalendarMonthProps {
  hidden?: boolean
  onSelect: (date: Date) => void
}

export function CalendarMonth({hidden, onSelect}: CalendarMonthProps) {
  const {focusedDate, firstWeekDay} = useCalendar()
  const {t} = useTranslation()

  return (
    <div aria-hidden={hidden || false} data-ui="CalendarMonth">
      <div {...stylex.props(styles.grid)}>
        {WEEK_DAY_NAME_KEYS[firstWeekDay].map((weekdayDay) => (
          <div key={weekdayDay} {...stylex.props(styles.weekday)}>
            <Text as="div" hasCapsize justify="center" type="label">
              {t(weekdayDay)}
            </Text>
          </div>
        ))}

        {useWeeksOfMonth(focusedDate).map((week, weekIdx) =>
          week.days.map((weekDayDate, dayIdx) => {
            return (
              <CalendarDay key={`${weekIdx}-${dayIdx}`} date={weekDayDate} onSelect={onSelect} />
            )
          }),
        )}
      </div>
    </div>
  )
}
