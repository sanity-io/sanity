import {useEvents} from '../../../../../core/store/events/EventsProvider'
import {getSelectedRevision} from '../../../../../core/store/events/resolveRevisions'
import {type EventsStoreRevision} from '../../../../../core/store/events/types'
import {usePaneRouter} from '../../../../components/paneRouter/usePaneRouter'

/**
 * The revision the pickers select. A discarded draft is not selectable, so it is `null` when the
 * events store resolved to the last revision of one.
 */
export function useSelectedRevision(): EventsStoreRevision | null {
  const {events, revision} = useEvents()
  const {params} = usePaneRouter()
  return getSelectedRevision({events, rev: params?.rev, revision})
}
