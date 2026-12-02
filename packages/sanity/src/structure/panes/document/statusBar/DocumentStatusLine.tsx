import {
  // oxlint-disable-next-line no-restricted-imports
  Button,
  Skeleton,
} from '@sanity/ui'
import {AnimatePresence, motion} from 'motion/react'
import {useCallback, useEffect, useLayoutEffect, useState} from 'react'
import {AvatarSkeleton, usePerspective, UserAvatar, useTranslation} from 'sanity'
import {Text, Flex, Box} from 'ui5'

import {TIMELINE_ITEM_I18N_KEY_MAPPING} from '../../../../core/field/diff/components/constants'
import {useRelativeTime} from '../../../../core/hooks/useRelativeTime'
import {useSyncState} from '../../../../core/hooks/useSyncState'
import {getTargetScopeId} from '../../../../core/hooks/useTargetDocumentState'
import {isPublishedPerspective} from '../../../../core/releases/util/util'
import {useEvents} from '../../../../core/store/events/EventsProvider'
import {useTimelineSelector} from '../../../../core/store/history/useTimelineSelector'
import {useSource} from '../../../../core/studio/source'
import {HISTORY_INSPECTOR_NAME} from '../constants'
import {TIMELINE_ITEM_I18N_KEY_MAPPING as TIMELINE_ITEM_I18N_KEY_MAPPING_LEGACY} from '../timeline/timelineI18n'
import {useDocumentPane} from '../useDocumentPane'
import {useDocumentPaneInfo} from '../useDocumentPaneInfo'
import {DocumentStatusPulse} from './DocumentStatusPulse/DocumentStatusPulse'

const RELATIVE_TIME_OPTIONS = {
  minimal: true,
  useTemporalPhrase: true,
} as const

const MotionButton = motion.create(Button)
const MotionBox = motion.create(Box)

function getDocumentStatusKey(timelineKey: string): string {
  // the status line should show a different label than timeline changes view
  if (timelineKey === 'timeline.operation.published') {
    return 'document-status.last-published'
  }
  return timelineKey
}

const ButtonSkeleton = () => {
  return (
    <Flex alignItems="center" gap={3} paddingLeft={1} paddingRight={2} paddingY={2}>
      <div style={{margin: -5}}>
        <AvatarSkeleton $size={0} animated />
      </div>
      <Skeleton animated style={{width: '80px', height: '15px'}} radius={2} />
    </Flex>
  )
}

const DocumentStatusButton = ({
  author,
  translationKey,
  timestamp = '',
}: {
  author: string
  translationKey: string
  timestamp?: string
}) => {
  const {onHistoryOpen, inspector, onHistoryClose} = useDocumentPane()
  const {t} = useTranslation()
  const relativeTime = useRelativeTime(timestamp, RELATIVE_TIME_OPTIONS)

  const isHistoryOpen = inspector?.name === HISTORY_INSPECTOR_NAME
  const handleStatusClick = useCallback(() => {
    if (isHistoryOpen) {
      onHistoryClose()
    } else {
      onHistoryOpen('status_line')
    }
  }, [isHistoryOpen, onHistoryClose, onHistoryOpen])

  return (
    <MotionButton
      data-testid="pane-footer-document-status"
      animate={{opacity: 1}}
      initial={{opacity: 0}}
      exit={{opacity: 0}}
      mode="bleed"
      onClick={handleStatusClick}
      padding={2}
      muted
    >
      <Flex alignItems="center" flexBasis="auto" flexGrow={0} flexShrink={0} gap={3}>
        {author && (
          // Flex, so the tooltip's inline-block wrapper does not add line height below the avatar
          <div style={{display: 'flex', margin: -5}}>
            <UserAvatar user={author} size={0} withTooltip />
          </div>
        )}
        <Text muted size={1} as="div" trim={true}>
          {t(translationKey)} {relativeTime}
        </Text>
      </Flex>
    </MotionButton>
  )
}

const FallbackStatus = () => {
  const {editState} = useDocumentPane()
  const {selectedPerspective} = usePerspective()

  function getStatus() {
    if (isPublishedPerspective(selectedPerspective) && editState?.published?._updatedAt) {
      return {
        translationKey: TIMELINE_ITEM_I18N_KEY_MAPPING.published.createDocumentVersion,
        timestamp: editState.published._updatedAt,
      }
    }
    if (editState?.version?._updatedAt) {
      return {
        translationKey:
          editState.version._updatedAt === editState.version._createdAt
            ? TIMELINE_ITEM_I18N_KEY_MAPPING.version.createDocumentVersion
            : TIMELINE_ITEM_I18N_KEY_MAPPING.version.editDocumentVersion,
        timestamp: editState.version._updatedAt,
      }
    }
    if (editState?.draft?._updatedAt) {
      return {
        translationKey:
          editState.draft._updatedAt === editState.draft._createdAt
            ? TIMELINE_ITEM_I18N_KEY_MAPPING.draft.createDocumentVersion
            : TIMELINE_ITEM_I18N_KEY_MAPPING.draft.editDocumentVersion,
        timestamp: editState.draft._updatedAt,
      }
    }
    return null
  }
  const status = getStatus()
  if (!status) {
    return null
  }
  return (
    <DocumentStatusButton
      author=""
      translationKey={status.translationKey}
      timestamp={status.timestamp}
    />
  )
}

const EventsStatus = () => {
  const {events, loading} = useEvents()
  const event = events?.[0]

  if (!event && loading) {
    return <ButtonSkeleton />
  }
  if (!event) {
    return <FallbackStatus />
  }

  return (
    <DocumentStatusButton
      author={event.author}
      translationKey={getDocumentStatusKey(
        TIMELINE_ITEM_I18N_KEY_MAPPING[event.documentVariantType][event.type],
      )}
      timestamp={event.timestamp}
    />
  )
}

/* oxlint-disable no-deprecated -- renders the deprecated legacy document timeline */
const TimelineStatus = () => {
  const {timelineStore} = useDocumentPane()
  const chunks = useTimelineSelector(timelineStore, (state) => state.chunks)
  const loading = useTimelineSelector(timelineStore, (state) => state.isLoading)
  const event = chunks?.[0]

  if (!event && loading) {
    return <ButtonSkeleton />
  }
  if (!event) {
    return <FallbackStatus />
  }

  const author = Array.from(event.authors)[0]
  return (
    <DocumentStatusButton
      author={author}
      translationKey={getDocumentStatusKey(TIMELINE_ITEM_I18N_KEY_MAPPING_LEGACY[event.type])}
      timestamp={event.endTimestamp}
    />
  )
}
/* oxlint-enable no-deprecated */

const SYNCING_TIMEOUT = 1000
const SAVED_TIMEOUT = 3000

export function DocumentStatusLine() {
  const {value, targetDocumentState} = useDocumentPane()
  const {documentId, documentType} = useDocumentPaneInfo()
  const [status, setStatus] = useState<'saved' | 'syncing' | null>(null)
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  const source = useSource()
  // oxlint-disable-next-line no-deprecated -- the legacy timeline opt-out keeps working until the next major
  const eventsEnabled = source.beta?.eventsAPI?.documents

  // The scope of the document targeted by the selected perspective (undefined while the target is
  // resolving or when the draft/published pair applies).
  const scopeId = getTargetScopeId(targetDocumentState)
  const syncState = useSyncState(documentId, documentType, scopeId)

  const lastUpdated = value?._updatedAt

  // oxlint-disable-next-line consistent-return
  useEffect(() => {
    // Schedule an update to set the status to 'saved' when status changed to 'syncing.
    // We use `syncState.isSyncing` here to avoid the status being set to 'saved' when the document is syncing.
    if (status === 'syncing' && !syncState.isSyncing) {
      const timerId = setTimeout(() => setStatus('saved'), SYNCING_TIMEOUT)
      return () => clearTimeout(timerId)
    }
    // Schedule an update to clear the status when status changed to 'saved'
    if (status === 'saved') {
      const timerId = setTimeout(() => setStatus(null), SAVED_TIMEOUT)
      return () => clearTimeout(timerId)
    }
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- pre-existing violation, to be fixed in a follow-up
  }, [status, lastUpdated, syncState.isSyncing])

  // Clear the status when documentId changes to make sure we don't show the wrong status when opening a new document
  useLayoutEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect -- pre-existing violation, to be fixed in a follow-up
    setStatus(null)
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- pre-existing violation, to be fixed in a follow-up
  }, [documentId])

  // Set status to 'syncing' when lastUpdated changes and we go from not syncing to syncing
  useLayoutEffect(() => {
    if (syncState.isSyncing) {
      // oxlint-disable-next-line react/set-state-in-effect -- pre-existing violation, to be fixed in a follow-up
      setStatus('syncing')
    }
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- pre-existing violation, to be fixed in a follow-up
  }, [syncState.isSyncing, lastUpdated])

  return (
    <AnimatePresence>
      {status ? (
        <MotionBox
          paddingLeft={2}
          animate={{opacity: 1}}
          initial={{opacity: 0}}
          exit={{opacity: 0}}
        >
          <DocumentStatusPulse status={status || undefined} />
        </MotionBox>
      ) : (
        <>{eventsEnabled ? <EventsStatus /> : <TimelineStatus />}</>
      )}
    </AnimatePresence>
  )
}
