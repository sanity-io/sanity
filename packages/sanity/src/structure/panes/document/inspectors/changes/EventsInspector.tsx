import {HStack} from '@astryxdesign/core/HStack'
import {Spinner} from '@astryxdesign/core/Spinner'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {diffInput, wrap} from '@sanity/diff'
import {type Path} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {motion} from 'motion/react'
import {type ReactElement, type ReactNode, useMemo, useState} from 'react'
import {useSyncObservable} from 'react-rx'
import {type DocumentGroupEvent, type ObjectSchemaType, usePerspective} from 'sanity'
import {DocumentChangeContext} from 'sanity/_singletons'
import {Translate, useTranslation} from 'sanity/i18n'

import {BoundaryElementProvider, StudioCard} from '../../../../../core/astryx'
import {ChangeFieldWrapper} from '../../../../../core/changeIndicators/ChangeFieldWrapper'
import {LoadingBlock} from '../../../../../core/components/loadingBlock/LoadingBlock'
import {ScrollContainer} from '../../../../../core/components/scroll/scrollContainer'
import {ChangeList} from '../../../../../core/field/diff/components/ChangeList'
import {ChangesError} from '../../../../../core/field/diff/components/ChangesError'
import {NoChanges} from '../../../../../core/field/diff/components/NoChanges'
import {type DocumentChangeContextInstance} from '../../../../../core/field/diff/contexts/DocumentChangeContext'
import {type ObjectDiff} from '../../../../../core/field/types'
import {useEditState} from '../../../../../core/hooks/useEditState'
import {getTargetSiblings} from '../../../../../core/hooks/useTargetDocumentState'
import {isReleaseDocument} from '../../../../../core/releases/store/types'
import {useEvents} from '../../../../../core/store/events/EventsProvider'
import {isNonSelectableTerminalEvent} from '../../../../../core/store/events/types'
import {structureLocaleNamespace} from '../../../../i18n'
import {textStyles} from '../../textStyles'
import {EventsTimelineMenu} from '../../timeline/events/EventsTimelineMenu'
import {useDocumentPane} from '../../useDocumentPane'
import {getPublishedComparisonBase, getPublishedSiblingScopeId} from './getPublishedComparisonBase'

const layoutStyles = stylex.create({
  header: {
    position: 'relative',
  },
  range: {
    alignItems: 'center',
    display: 'grid',
    gap: '0.25em',
    gridTemplateColumns: '48px 1fr',
    paddingBlockEnd: primitives['--sanity-space-2'],
    paddingInline: primitives['--sanity-space-2'],
  },
  spinnerContainer: {
    bottom: -4,
    position: 'absolute',
    width: '100%',
  },
  scroller: {
    height: '100%',
    overflow: 'auto',
    position: 'relative',
    scrollBehavior: 'smooth',
  },
  layout1: {
    marginBlockEnd: primitives['--sanity-space-3'],
  },
  layout2: {
    overflow: 'hidden',
  },
  layout3: {
    flex: 1,
  },
  layout4: {
    flexBasis: '0%',
    flexGrow: 1,
  },
})

const DIFF_INITIAL_VALUE = {
  diff: null,
  loading: true,
  error: null,
}

interface FieldWrapperProps {
  path: Path
  children: ReactNode
  hasRevertHover: boolean
}

function PassThroughFieldWrapper(props: FieldWrapperProps) {
  return props.children
}

function EventsFieldWrapper(props: FieldWrapperProps) {
  return props.path.length > 0 ? <ChangeFieldWrapper {...props} /> : props.children
}

function CompareWithPublishedView() {
  const {documentId, documentType, schemaType, editState, displayed, targetDocumentState} =
    useDocumentPane()
  const {selectedPerspective, selectedPerspectiveName, selectedReleaseId} = usePerspective()
  const {t} = useTranslation(structureLocaleNamespace)

  // "Published" means this lane's published sibling, not the group's published document.
  const siblings = getTargetSiblings(targetDocumentState)
  const siblingScopeId = getPublishedSiblingScopeId(siblings)
  const siblingEditState = useEditState(documentId, documentType, 'default', siblingScopeId)
  const publishedComparisonBase = getPublishedComparisonBase({
    siblings,
    siblingVersion: siblingEditState.version,
    published: editState?.published,
  })

  const rootDiff = useMemo(() => {
    const diff = diffInput(
      wrap(publishedComparisonBase ?? {}, {author: ''}),
      wrap(displayed ?? {}, {author: ''}),
    ) as ObjectDiff

    return diff
  }, [publishedComparisonBase, displayed])

  if (!publishedComparisonBase) {
    // This lane has never been published — there is nothing to compare against.
    return null
  }
  if (selectedReleaseId && !editState?.version) {
    return null
  }
  if (selectedPerspective === 'drafts' && !editState?.draft) {
    return null
  }
  if (selectedPerspectiveName === 'published' || !displayed?._rev) {
    return null
  }
  return (
    <VStack gap={2} data-testid="compare-with-published" xstyle={layoutStyles.layout1}>
      <StudioCard borderBottom paddingBottom={3}>
        <VStack gap={3} paddingBlockStart={1}>
          <Text type="supporting" color="inherit" weight="medium" as="div" hasCapsize>
            {t('events.compare-with-published.title')}
          </Text>
          <Text type="supporting" color="inherit" as="div" hasCapsize xstyle={textStyles.muted}>
            <Translate
              i18nKey="events.compare-with-published.description"
              t={t}
              values={{
                version: isReleaseDocument(selectedPerspective)
                  ? selectedPerspective.metadata?.title
                  : 'draft',
              }}
            />
          </Text>
        </VStack>
      </StudioCard>
      <DocumentChangeContext.Provider
        value={{
          documentId,
          schemaType,
          rootDiff,
          isComparingCurrent: true,
          FieldWrapper: PassThroughFieldWrapper,
          value: displayed,
          showFromValue: true,
        }}
      >
        <VStack paddingBlock={1}>
          <ChangeList diff={rootDiff} schemaType={schemaType} />
        </VStack>
      </DocumentChangeContext.Provider>
    </VStack>
  )
}

export function EventsInspector({showChanges}: {showChanges: boolean}): ReactElement {
  const {documentId, schemaType, timelineError, value, formState} = useDocumentPane()
  const [scrollRef, setScrollRef] = useState<HTMLDivElement | null>(null)

  const {events, revision, sinceRevision, getChangesList} = useEvents()

  const isComparingCurrent = !revision?.revisionId
  const changesList$ = useMemo(() => getChangesList(), [getChangesList])
  // Kept synchronous: the diff must stay coherent with the synchronous
  // `events` / `revision` / `sinceRevision` values it is derived from, and it
  // feeds `undoChange` revert patches — a stale deferred diff could build
  // revert writes against outdated document state.
  const {
    diff,
    loading: diffLoading,
    error: diffError,
  } = useSyncObservable(changesList$, DIFF_INITIAL_VALUE)

  const {t} = useTranslation('studio')

  const documentContext: DocumentChangeContextInstance = useMemo(() => {
    return {
      documentId,
      schemaType,
      FieldWrapper: EventsFieldWrapper,
      rootDiff: diff,
      isComparingCurrent: isComparingCurrent && !formState?.readOnly,
      value,
      showFromValue: true,
    }
  }, [diff, documentId, isComparingCurrent, formState?.readOnly, schemaType, value])

  const [sinceEvent, toEvent] = useMemo(() => {
    if (!events) return [null, null]
    const [lastEvent] = events
    const revisionEvent = events.find((e) => e.id === revision?.revisionId)
    // Discard is not selectable. Do not use it as the live to-event when the
    // current revision did not resolve (e.g. an unpublished draft was discarded).
    const fallbackToEvent =
      lastEvent && isNonSelectableTerminalEvent(lastEvent) ? null : lastEvent || null
    return [
      events.find((e) => e.id === sinceRevision?.revisionId) || null,
      revisionEvent || fallbackToEvent,
    ]
  }, [events, revision?.revisionId, sinceRevision?.revisionId])

  const sinceEvents = useMemo(() => {
    // The sinceEvents need to account the toEvent showing only events that are older than the toEvent
    if (!toEvent) return events.slice(1)
    return events.slice(events.indexOf(toEvent) + 1).map((event) => {
      // If the to event has a parent id, we need to remove the parent id from the since events or they won't be rendered, as they have no parent to expand.
      if (
        ('parentId' in toEvent && 'parentId' in event && event.parentId === toEvent.parentId) ||
        ('parentId' in event && toEvent.id === event.parentId)
      ) {
        return {...event, parentId: undefined}
      }
      return event
    })
  }, [events, toEvent])
  if (!events.length) {
    return (
      <VStack paddingInline={2}>
        <VStack padding={3} gap={3}>
          <Text type="supporting" color="inherit" weight="medium" as="div" hasCapsize>
            {t('timeline.error.no-document-history-title')}
          </Text>
          <Text type="supporting" color="inherit" as="div" hasCapsize xstyle={textStyles.muted}>
            {t('timeline.error.no-document-history-description')}
          </Text>
        </VStack>
      </VStack>
    )
  }
  return (
    <VStack data-testid="review-changes-pane" height="100%" xstyle={layoutStyles.layout2}>
      <VStack padding={3} xstyle={layoutStyles.header}>
        <div {...stylex.props(layoutStyles.range)}>
          <Text type="supporting" color="inherit" as="div" hasCapsize xstyle={textStyles.muted}>
            {t('changes.inspector.from-label')}
          </Text>
          <EventsTimelineMenu
            event={sinceEvent || null}
            events={sinceEvents}
            mode="since"
            placement="bottom-start"
          />
          <Text type="supporting" color="inherit" as="div" hasCapsize xstyle={textStyles.muted}>
            {t('changes.inspector.to-label')}
          </Text>
          <EventsTimelineMenu
            event={toEvent || null}
            events={events}
            mode="rev"
            placement="bottom-end"
          />
        </div>
        {diffLoading && (
          <motion.div
            animate={{opacity: 1}}
            initial={{opacity: 0}}
            transition={{delay: 0.2, duration: 0.2}}
          >
            <HStack justify="center" align="center" gap={2} xstyle={layoutStyles.spinnerContainer}>
              <Text size="xsm" color="inherit" as="div" hasCapsize xstyle={textStyles.muted}>
                {t('changes.loading-changes')}
              </Text>
              <Spinner size="sm" />
            </HStack>
          </motion.div>
        )}
      </VStack>

      <StudioCard paddingX={2} paddingY={2} xstyle={layoutStyles.layout3}>
        <BoundaryElementProvider element={scrollRef}>
          <ScrollContainer
            className={stylex.props(layoutStyles.scroller).className}
            data-ui="Scroller"
            ref={setScrollRef}
          >
            <VStack paddingInline={3} height="100%" xstyle={layoutStyles.layout4}>
              {showChanges && (
                <Content
                  documentContext={documentContext}
                  error={timelineError || diffError}
                  loading={revision?.loading || sinceRevision?.loading || false}
                  schemaType={schemaType}
                  sameRevisionSelected={Boolean(
                    sinceEvent && toEvent && sinceEvent.id === toEvent.id,
                  )}
                  sinceEvent={sinceEvent}
                />
              )}
            </VStack>
          </ScrollContainer>
        </BoundaryElementProvider>
      </StudioCard>
    </VStack>
  )
}

function Content({
  error,
  documentContext,
  loading,
  schemaType,
  sameRevisionSelected,
  sinceEvent,
}: {
  error?: Error | null
  documentContext: DocumentChangeContextInstance
  loading: boolean
  schemaType: ObjectSchemaType
  sameRevisionSelected: boolean
  sinceEvent: DocumentGroupEvent | null
}) {
  if (error) {
    return (
      <>
        <CompareWithPublishedView />
        {sinceEvent?.type !== 'historyCleared' && <ChangesError error={error} />}
      </>
    )
  }

  if (loading) {
    return <LoadingBlock showText />
  }
  if (sameRevisionSelected) {
    return <SameRevisionSelected />
  }

  if (!documentContext.rootDiff) {
    return (
      <motion.div
        animate={{opacity: 1}}
        initial={{opacity: 0}}
        transition={{delay: 0.2, duration: 0.2}}
      >
        <NoChanges />
      </motion.div>
    )
  }

  return (
    <DocumentChangeContext.Provider value={documentContext}>
      <VStack paddingBlock={1}>
        <ChangeList diff={documentContext.rootDiff} schemaType={schemaType} />
      </VStack>
    </DocumentChangeContext.Provider>
  )
}

function SameRevisionSelected() {
  const {t} = useTranslation('')
  return (
    <motion.div
      animate={{opacity: 1}}
      initial={{opacity: 0}}
      transition={{delay: 0.2, duration: 0.2}}
    >
      <VStack gap={3} paddingBlockStart={2}>
        <Text type="supporting" color="inherit" weight="medium" as="h3" hasCapsize>
          {t('changes.same-revision-selected-title')}
        </Text>
        <Text type="supporting" color="inherit" as="p" hasCapsize xstyle={textStyles.muted}>
          <Translate i18nKey="changes.same-revision-selected-description" t={t} />
        </Text>
      </VStack>
    </motion.div>
  )
}
