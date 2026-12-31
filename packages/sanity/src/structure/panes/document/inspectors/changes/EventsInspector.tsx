import {diffInput, wrap} from '@sanity/diff'
import {type Path, type SanityDocument} from '@sanity/types'
import {BoundaryElementProvider, Card} from '@sanity/ui'
import {motion} from 'motion/react'
import {type ReactElement, type ReactNode, useMemo, useState} from 'react'
import {useSyncObservable} from 'react-rx'
import {
  type DocumentGroupEvent,
  type ObjectSchemaType,
  type PublishDocumentVersionEvent,
  usePerspective,
} from 'sanity'
import {DocumentChangeContext} from 'sanity/_singletons'
import {Translate, useTranslation} from 'sanity/i18n'
import {Spinner, Text, Flex, Box, Grid} from 'ui5'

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
import {buildDocumentForDiffInput} from '../../../../../core/store/events/getDocumentChanges'
import {
  isNonSelectableTerminalEvent,
  isPublishDocumentVersionEvent,
} from '../../../../../core/store/events/types'
import {usePaneRouter} from '../../../../components/paneRouter/usePaneRouter'
import {structureLocaleNamespace} from '../../../../i18n'
import {EventsTimelineMenu} from '../../timeline/events/EventsTimelineMenu'
import {useDocumentPane} from '../../useDocumentPane'
import {spinnerContainer} from './EventsInspector.css'
import {getPublishedComparisonBase, getPublishedSiblingScopeId} from './getPublishedComparisonBase'
import {scroller} from './Scroller.css'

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

function CompareWithPublishedView({
  publishedComparisonBase,
}: {
  publishedComparisonBase: SanityDocument | null
}) {
  const {documentId, schemaType, editState, displayed} = useDocumentPane()
  const {selectedPerspective, selectedPerspectiveName, selectedReleaseId} = usePerspective()
  const {t} = useTranslation(structureLocaleNamespace)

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
    <Flex gap={2} marginBottom={3} flexDirection="column" data-testid="compare-with-published">
      <Card borderBottom paddingBottom={3}>
        <Flex gap={3} paddingTop={1} flexDirection="column">
          <Text size={1} weight="medium" as="div" trim={true}>
            {t('events.compare-with-published.title')}
          </Text>
          <Text size={1} muted as="div" trim={true}>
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
        </Flex>
      </Card>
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
        <Box paddingY={1}>
          <ChangeList diff={rootDiff} schemaType={schemaType} />
        </Box>
      </DocumentChangeContext.Provider>
    </Flex>
  )
}

export function EventsInspector({showChanges}: {showChanges: boolean}): ReactElement {
  const {
    documentId,
    documentType,
    schemaType,
    editState,
    displayed,
    targetDocumentState,
    timelineError,
    value,
    formState,
  } = useDocumentPane()
  const {params: paneParams} = usePaneRouter()
  const {selectedPerspective, selectedPerspectiveName, selectedReleaseId} = usePerspective()
  const [scrollRef, setScrollRef] = useState<HTMLDivElement | null>(null)

  const {events, revision, sinceRevision, getChangesList} = useEvents()

  // "Published" means this lane's published sibling, not the group's published document.
  const siblings = getTargetSiblings(targetDocumentState)
  const siblingScopeId = getPublishedSiblingScopeId(siblings)
  const siblingEditState = useEditState(documentId, documentType, 'default', siblingScopeId)
  const publishedComparisonBase = getPublishedComparisonBase({
    siblings,
    siblingVersion: siblingEditState.version,
    published: editState?.published,
  })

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

  // When a published document exists (e.g. created live or published via a release)
  // but no publish event appears in this variant's event stream, fall back to
  // diffing the live published document against the current draft/version so
  // `@lastPublished` does not collapse onto the draft's own creation event.
  const hasPublishedEventInHistory = useMemo(
    () => events.some(isPublishDocumentVersionEvent),
    [events],
  )
  const hasEditableCurrentVersion = selectedReleaseId
    ? Boolean(editState?.version)
    : selectedPerspective === 'drafts'
      ? Boolean(editState?.draft)
      : false
  const canCompareWithPublished = Boolean(
    publishedComparisonBase &&
    hasEditableCurrentVersion &&
    selectedPerspectiveName !== 'published' &&
    displayed?._rev,
  )
  const currentVersionId = selectedReleaseId
    ? editState?.version?._id || documentId
    : displayed?._id || documentId

  const publishedFallbackEvent = useMemo<PublishDocumentVersionEvent | null>(() => {
    if (hasPublishedEventInHistory || !canCompareWithPublished || !publishedComparisonBase) {
      return null
    }
    return {
      type: 'publishDocumentVersion',
      id: '@lastPublished',
      documentId: currentVersionId,
      revisionId: publishedComparisonBase._rev,
      versionId: currentVersionId,
      timestamp: publishedComparisonBase._updatedAt,
      author: '',
      publishCause: 'document.publish',
      documentVariantType: selectedReleaseId ? 'version' : 'draft',
    }
  }, [
    hasPublishedEventInHistory,
    canCompareWithPublished,
    publishedComparisonBase,
    currentVersionId,
    selectedReleaseId,
  ])

  const isSinceLastPublished = !paneParams?.since || paneParams.since === '@lastPublished'
  const isComparingWithPublishedFallback = Boolean(
    publishedFallbackEvent && isComparingCurrent && isSinceLastPublished,
  )

  const publishedFallbackDiff = useMemo(() => {
    if (!isComparingWithPublishedFallback || !publishedComparisonBase || !displayed) {
      return null
    }
    const fallbackDiff = diffInput(
      wrap(buildDocumentForDiffInput(publishedComparisonBase), null),
      wrap(buildDocumentForDiffInput(displayed), null),
    ) as ObjectDiff
    return fallbackDiff.isChanged ? fallbackDiff : null
  }, [isComparingWithPublishedFallback, publishedComparisonBase, displayed])

  const effectiveDiff = isComparingWithPublishedFallback ? publishedFallbackDiff : diff

  const documentContext: DocumentChangeContextInstance = useMemo(() => {
    return {
      documentId,
      schemaType,
      FieldWrapper: EventsFieldWrapper,
      rootDiff: effectiveDiff,
      isComparingCurrent: isComparingCurrent && !formState?.readOnly,
      value,
      showFromValue: true,
    }
  }, [effectiveDiff, documentId, isComparingCurrent, formState?.readOnly, schemaType, value])

  const [sinceEvent, toEvent] = useMemo(() => {
    if (!events) return [null, null]
    const [lastEvent] = events
    const revisionEvent = events.find((e) => e.id === revision?.revisionId)
    // Discard is not selectable. Do not use it as the live to-event when the
    // current revision did not resolve (e.g. an unpublished draft was discarded).
    const fallbackToEvent =
      lastEvent && isNonSelectableTerminalEvent(lastEvent) ? null : lastEvent || null
    return [
      isComparingWithPublishedFallback
        ? publishedFallbackEvent
        : events.find((e) => e.id === sinceRevision?.revisionId) || null,
      revisionEvent || fallbackToEvent,
    ]
  }, [
    events,
    revision?.revisionId,
    sinceRevision?.revisionId,
    isComparingWithPublishedFallback,
    publishedFallbackEvent,
  ])

  const sinceEvents = useMemo(() => {
    // The sinceEvents need to account the toEvent showing only events that are older than the toEvent
    const olderEvents = !toEvent
      ? events.slice(1)
      : events.slice(events.indexOf(toEvent) + 1).map((event) => {
          // If the to event has a parent id, we need to remove the parent id from the since events or they won't be rendered, as they have no parent to expand.
          if (
            ('parentId' in toEvent && 'parentId' in event && event.parentId === toEvent.parentId) ||
            ('parentId' in event && toEvent.id === event.parentId)
          ) {
            return {...event, parentId: undefined}
          }
          return event
        })
    return publishedFallbackEvent && isComparingCurrent
      ? [...olderEvents, publishedFallbackEvent]
      : olderEvents
  }, [events, toEvent, publishedFallbackEvent, isComparingCurrent])
  if (!events.length) {
    return (
      <Box paddingX={2}>
        <Flex padding={3} gap={3} flexDirection="column">
          <Text size={1} weight="medium" as="div" trim={true}>
            {t('timeline.error.no-document-history-title')}
          </Text>
          <Text muted size={1} as="div" trim={true}>
            {t('timeline.error.no-document-history-description')}
          </Text>
        </Flex>
      </Box>
    )
  }
  return (
    <Flex data-testid="review-changes-pane" flexDirection="column" height="100%" overflow="hidden">
      <Box padding={3} style={{position: 'relative'}}>
        <Grid
          paddingX={2}
          paddingBottom={2}
          gridTemplateColumns="48px 1fr"
          style={{alignItems: 'center', gap: '0.25em'}}
        >
          <Text size={1} muted as="div" trim={true}>
            {t('changes.inspector.from-label')}
          </Text>
          <EventsTimelineMenu
            event={sinceEvent || null}
            events={sinceEvents}
            mode="since"
            placement="bottom-start"
          />
          <Text size={1} muted as="div" trim={true}>
            {t('changes.inspector.to-label')}
          </Text>
          <EventsTimelineMenu
            event={toEvent || null}
            events={events}
            mode="rev"
            placement="bottom-end"
          />
        </Grid>
        {!isComparingWithPublishedFallback && diffLoading && (
          <motion.div
            animate={{opacity: 1}}
            initial={{opacity: 0}}
            transition={{delay: 0.2, duration: 0.2}}
          >
            <Flex className={spinnerContainer} justifyContent="center" alignItems="center" gap={2}>
              <Text muted size={0} as="div" trim={true}>
                {t('changes.loading-changes')}
              </Text>
              <Spinner size={0} />
            </Flex>
          </motion.div>
        )}
      </Box>

      <Card flex={1} paddingX={2} paddingY={2}>
        <BoundaryElementProvider element={scrollRef}>
          <ScrollContainer className={scroller} data-ui="Scroller" ref={setScrollRef}>
            <Box flexBasis="0%" flexGrow={1} paddingX={3} height="100%">
              {showChanges && (
                <Content
                  documentContext={documentContext}
                  error={
                    isComparingWithPublishedFallback ? timelineError : timelineError || diffError
                  }
                  loading={
                    isComparingWithPublishedFallback
                      ? false
                      : revision?.loading || sinceRevision?.loading || false
                  }
                  publishedComparisonBase={publishedComparisonBase}
                  schemaType={schemaType}
                  sameRevisionSelected={Boolean(
                    sinceEvent && toEvent && sinceEvent.id === toEvent.id,
                  )}
                  sinceEvent={sinceEvent}
                />
              )}
            </Box>
          </ScrollContainer>
        </BoundaryElementProvider>
      </Card>
    </Flex>
  )
}

function Content({
  error,
  documentContext,
  loading,
  publishedComparisonBase,
  schemaType,
  sameRevisionSelected,
  sinceEvent,
}: {
  error?: Error | null
  documentContext: DocumentChangeContextInstance
  loading: boolean
  publishedComparisonBase: SanityDocument | null
  schemaType: ObjectSchemaType
  sameRevisionSelected: boolean
  sinceEvent: DocumentGroupEvent | null
}) {
  if (error) {
    return (
      <>
        <CompareWithPublishedView publishedComparisonBase={publishedComparisonBase} />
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
      <Box paddingY={1}>
        <ChangeList diff={documentContext.rootDiff} schemaType={schemaType} />
      </Box>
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
      <Flex gap={3} paddingTop={2} flexDirection="column">
        <Text size={1} weight="medium" as="h3" trim={true}>
          {t('changes.same-revision-selected-title')}
        </Text>
        <Text as="p" size={1} muted trim={true}>
          <Translate i18nKey="changes.same-revision-selected-description" t={t} />
        </Text>
      </Flex>
    </motion.div>
  )
}
