import {CheckmarkCircleIcon} from '@sanity/icons/CheckmarkCircle'
import {ClockIcon} from '@sanity/icons/Clock'
import {ErrorOutlineIcon} from '@sanity/icons/ErrorOutline'
import {
  getDocumentValidationStamp,
  getServerValidationState,
  type ServerValidationState,
  type ValidationStamp,
} from '@sanity/validation/_internal'
import {useMemo} from 'react'
import {useObservable} from 'react-rx'
import {combineLatest} from 'rxjs'
import {map} from 'rxjs/operators'
import {Box, Icon, Text} from 'ui5'

import {ToneIcon} from '../../ui-components/toneIcon/ToneIcon'
import {Tooltip} from '../../ui-components/tooltip/Tooltip'
import {useTranslation} from '../i18n/hooks/useTranslation'
import {type PerspectiveStack} from '../perspective/types'
import {type DocumentPreviewStore} from '../preview/documentPreviewStore'
import {getDraftId, getPublishedId, getVersionId} from '../util/draftUtils'
import {isRecord} from '../util/isRecord'

interface BadgeState {
  state: ServerValidationState
  stamp: ValidationStamp | null
}

const icons = {
  valid: <ToneIcon icon={CheckmarkCircleIcon} tone="positive" />,
  invalid: <ToneIcon icon={ErrorOutlineIcon} tone="critical" />,
  pending: <ToneIcon icon={ClockIcon} tone="default" />,
} as const

/** The preview store batches these fields for all rows, along with the fields of their previews. */
const STAMP_PATHS = [['_rev'], ['_stamp']]

function isRevision(value: unknown): value is {_rev: string} {
  return isRecord(value) && typeof value._rev === 'string'
}

function getStackIds(documentId: string, perspectiveStack: PerspectiveStack): string[] {
  const publishedId = getPublishedId(documentId)
  const ids = perspectiveStack.map((name) => {
    if (name === 'drafts') return getDraftId(publishedId)
    if (name === 'published') return publishedId
    return getVersionId(publishedId, name)
  })
  return [...new Set([...ids, publishedId])]
}

/**
 * The Tier 1 server validation status of the document a list row shows: the first version of it
 * in the perspective stack, as in the row's preview.
 *
 * @internal
 */
export function ServerValidationBadge({
  documentId,
  documentPreviewStore,
  perspectiveStack,
}: {
  documentId: string
  documentPreviewStore: DocumentPreviewStore
  perspectiveStack: PerspectiveStack
}) {
  const {t} = useTranslation()
  const stackKey = perspectiveStack.join(',')
  const state$ = useMemo(() => {
    const ids = getStackIds(documentId, stackKey ? stackKey.split(',') : [])
    return combineLatest(
      ids.map((id) => documentPreviewStore.observePaths({_id: id}, STAMP_PATHS)),
    ).pipe(
      map((documents: unknown[]): BadgeState | null => {
        const document = documents.find(isRevision)
        if (!document) return null
        const stamp = getDocumentValidationStamp(document)
        return {state: getServerValidationState(document._rev, stamp), stamp}
      }),
    )
  }, [documentId, documentPreviewStore, stackKey])
  const badge = useObservable(state$, null)

  if (!badge) return null
  const {state, stamp} = badge
  const label =
    state === 'invalid'
      ? t('server-validation.status.invalid', {count: stamp?.errors ?? 0})
      : t(`server-validation.status.${state}`)

  return (
    <Tooltip
      portal
      content={
        <Text muted size={1}>
          <Box padding={1}>{label}</Box>
        </Text>
      }
    >
      <Text size={1} aria-label={label} data-testid={`server-validation-${state}`}>
        <Icon
          size={1}
          icon={state === 'valid' || state === 'invalid' ? icons[state] : icons.pending}
        />
      </Text>
    </Tooltip>
  )
}
