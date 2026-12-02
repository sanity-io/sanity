import {createContext} from 'react'

// oxlint-disable-next-line no-restricted-imports
import type {SchedulesContextValue} from '../../core/scheduled-publishing/contexts/Schedules'

/**
 * @deprecated Studio v7 removes this.
 * @internal
 */
export const SchedulesContext = createContext<SchedulesContextValue | undefined>(undefined)
