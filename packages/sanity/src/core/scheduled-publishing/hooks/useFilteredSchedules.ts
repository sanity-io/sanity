import {useMemo} from 'react'

import type {Schedule, ScheduleState} from '../types'

export function useFilteredSchedules(schedules: Schedule[], filter?: ScheduleState): Schedule[] {
  return useMemo(
    () => schedules.filter((schedule) => schedule.state === filter),
    [schedules, filter],
  )
}
