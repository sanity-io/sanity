import {BoundaryElementProvider, Card} from '@sanity/ui'
import {useToast} from '@sanity/ui/toast'
import * as stylex from '@stylexjs/stylex'
import {useCallback, useState} from 'react'
import {type DocumentGroupEvent} from 'sanity'
import {useTranslation} from 'sanity/i18n'
import {Flex} from 'ui5'

import {LoadingBlock} from '../../../../../core/components/loadingBlock/LoadingBlock'
import {ScrollContainer} from '../../../../../core/components/scroll/scrollContainer'
import {useEvents} from '../../../../../core/store/events/EventsProvider'
import {
  isDeleteDocumentGroupEvent,
  isDeleteDocumentVersionEvent,
  isScheduleDocumentVersionEvent,
  isUnpublishDocumentEvent,
  isUnscheduleDocumentVersionEvent,
} from '../../../../../core/store/events/types'
import {EventsTimeline} from '../../timeline/events/EventsTimeline'
import {TimelineError} from '../../timeline/TimelineError'
import {useDocumentPane} from '../../useDocumentPane'

const styles = stylex.create({
  scroller: {
    height: '100%',
    overflow: 'auto',
    position: 'relative',
    scrollBehavior: 'smooth',
  },
})

export function EventsSelector({showList}: {showList: boolean}) {
  const [scrollRef, setScrollRef] = useState<HTMLDivElement | null>(null)
  const [listHeight, setListHeight] = useState(0)
  const {setTimelineRange} = useDocumentPane()
  const getScrollerRef = useCallback(
    (el: HTMLDivElement | null) => {
      if (!listHeight && el) {
        /**
         * Hacky solution, the list height needs to be defined, it cannot be obtained from the parent using a `max-height: 100%`
         * Because the scroller won't work properly and it won't scroll to the selected element on mount.
         * To fix this, this component will set the list height to the height of the parent element - 1px, to avoid a double scroll line.
         */
        setListHeight(el.clientHeight ? el.clientHeight - 1 : 0)
        setScrollRef(el)
      }
    },
    [listHeight],
  )
  const {
    events,
    nextCursor,
    loading,
    error,
    revision,
    lastNonDeletedRevId,
    loadMoreEvents,
    findRangeForRevision,
    expandEvent,
  } = useEvents()

  const {t} = useTranslation('studio')
  const toast = useToast()

  const selectRev = useCallback(
    (event: DocumentGroupEvent) => {
      // Workaround for React Compiler not yet fully supporting try/catch/finally syntax
      const run = () => {
        if (
          isDeleteDocumentVersionEvent(event) ||
          isDeleteDocumentGroupEvent(event) ||
          isUnpublishDocumentEvent(event) ||
          isScheduleDocumentVersionEvent(event) ||
          isUnscheduleDocumentVersionEvent(event)
        ) {
          console.error('Event is not selectable')
          return
        }
        const [since, rev] = findRangeForRevision(event.id)
        setTimelineRange(since, rev)
      }
      try {
        run()
      } catch (err) {
        toast.push({
          closable: true,
          description: err.message,
          status: 'error',
          title: t('timeline.error.unable-to-load-revision'),
        })
      }
    },
    [t, toast, setTimelineRange, findRangeForRevision],
  )

  const initialLoad = loading && !events.length
  return (
    <Flex data-testid="review-changes-pane" flexDirection="column" height="100%">
      <Card flex={1} padding={2} paddingTop={0}>
        {error ? (
          <TimelineError />
        ) : (
          <BoundaryElementProvider element={scrollRef}>
            <ScrollContainer
              className={stylex.props(styles.scroller).className}
              data-ui="Scroller"
              ref={getScrollerRef}
            >
              {listHeight &&
              // This forces the list to unmount and remount, which is needed to reset the scroll position
              showList &&
              !initialLoad ? (
                <EventsTimeline
                  events={events}
                  fetchEventChildren={expandEvent}
                  hasMoreEvents={Boolean(nextCursor)}
                  selectedEventId={revision?.revisionId || lastNonDeletedRevId || undefined}
                  onLoadMore={loadMoreEvents}
                  onSelect={selectRev}
                  listMaxHeight={`${listHeight}px`}
                />
              ) : null}
              {loading && <LoadingBlock />}
            </ScrollContainer>
          </BoundaryElementProvider>
        )}
      </Card>
    </Flex>
  )
}
