import {CheckmarkCircleIcon} from '@sanity/icons/CheckmarkCircle'
import {ClockIcon} from '@sanity/icons/Clock'
import {ErrorOutlineIcon} from '@sanity/icons/ErrorOutline'
import {
  getServerValidationState,
  getValidationStampId,
  isValidationStampDocument,
  type ServerValidationState,
  type ValidationStamp,
} from '@sanity/validation/_internal'
import {useMemo} from 'react'
import {useObservable} from 'react-rx'
import {combineLatest, of} from 'rxjs'
import {distinctUntilChanged, map, switchMap} from 'rxjs/operators'
import {Box, Icon, Text} from 'ui5'

import {ToneIcon} from '../../ui-components/toneIcon/ToneIcon'
import {Tooltip} from '../../ui-components/tooltip/Tooltip'
import {useTranslation} from '../i18n/hooks/useTranslation'
import {type PerspectiveStack} from '../perspective/types'
import {type DocumentPreviewStore} from '../preview/documentPreviewStore'
import {getDraftId, getPublishedId, getVersionId} from '../util/draftUtils'

interface BadgeState {
  state: ServerValidationState
  stamp: ValidationStamp | null
}

const icons = {
  valid: <ToneIcon icon={CheckmarkCircleIcon} tone="positive" />,
  invalid: <ToneIcon icon={ErrorOutlineIcon} tone="critical" />,
  pending: <ToneIcon icon={ClockIcon} tone="default" />,
} as const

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
    return combineLatest(ids.map((id) => documentPreviewStore.observeDocument(id))).pipe(
      map((documents) => {
        const index = documents.findIndex(Boolean)
        return index === -1 ? null : {id: ids[index], document: documents[index]}
      }),
      distinctUntilChanged((a, b) => a?.id === b?.id && a?.document?._rev === b?.document?._rev),
      switchMap((found) =>
        found
          ? documentPreviewStore
              .observeDocument(getValidationStampId(found.id))
              .pipe(map((stampDocument) => ({document: found.document, stampDocument})))
          : of(null),
      ),
      map((found): BadgeState | null => {
        if (!found?.document) return null
        const stamp = isValidationStampDocument(found.stampDocument) ? found.stampDocument : null
        return {state: getServerValidationState(found.document._rev, stamp), stamp}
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
