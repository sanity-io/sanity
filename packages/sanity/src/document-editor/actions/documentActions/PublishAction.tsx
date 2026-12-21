import {PublishIcon} from '@sanity/icons/Publish'
import {useTelemetry} from '@sanity/telemetry/react'
import {isValidationErrorMarker} from '@sanity/types'
import {useToast} from '@sanity/ui/toast'
import {useCallback, useEffect, useMemo, useRef, useState} from 'react'
import {type DocumentActionComponent, useCurrentUser, usePerspective} from 'sanity'
import {useTranslation, type TFunction} from 'sanity/i18n'
import {Text} from 'ui5'

import {InsufficientPermissionsMessage} from '../../../core/components/InsufficientPermissionsMessage'
import {useDocumentOperation} from '../../../core/hooks/useDocumentOperation'
import {useEditState} from '../../../core/hooks/useEditState'
import {useRelativeTime} from '../../../core/hooks/useRelativeTime'
import {useSetImmediateValidation} from '../../../core/hooks/useSetImmediateValidation'
import {useSyncState} from '../../../core/hooks/useSyncState'
import {
  getPairTarget,
  getTargetScopeId,
  getTargetSiblings,
} from '../../../core/hooks/useTargetDocumentState'
import {useValidationStatus} from '../../../core/hooks/useValidationStatus'
import {documentEditorLocaleNamespace} from '../../../core/i18n/localeNamespaces'
import {getDefaultVariant} from '../../../core/perspective/getDefaultVariant'
import {isPublishedPerspective} from '../../../core/releases/util/util'
import {useDocumentPairPermissions} from '../../../core/store/grants/documentPairPermissions'
import {useDocumentEditor} from '../../hooks/useDocumentEditor'
import {
  DocumentPublished,
  PublishButtonDisabledComplete,
  PublishButtonDisabledStart,
  PublishButtonClicked,
} from './__telemetry__/documentActions.telemetry'
import {PUBLISH_DISABLED_REASON} from './operationDisabledReasons'

const PUBLISHED_STATE = {status: 'published'} as const

function getDisabledReason(
  reason: keyof typeof PUBLISH_DISABLED_REASON,
  publishedAt: string | undefined,
  t: TFunction,
) {
  if (reason === 'ALREADY_PUBLISHED' && publishedAt) {
    return <AlreadyPublished publishedAt={publishedAt} />
  }
  return t(PUBLISH_DISABLED_REASON[reason])
}

function AlreadyPublished({publishedAt}: {publishedAt: string}) {
  const {t} = useTranslation(documentEditorLocaleNamespace)
  const timeSincePublished = useRelativeTime(publishedAt, {useTemporalPhrase: true})
  return (
    <Text as="div" trim={true}>
      {t('action.publish.already-published.tooltip', {timeSincePublished})}
    </Text>
  )
}

// React Compiler needs functions that are hooks to have the `use` prefix, pascal case are treated as a component, these are hooks even though they're confusingly named `DocumentActionComponent`
/** @internal */
export const usePublishAction: DocumentActionComponent = (props) => {
  const {id, type, liveEdit, liveEditSchemaType, draft, published, release, version} = props
  const {selectedPerspective, selectedVariantNames} = usePerspective()
  const selectedVariantName = getDefaultVariant(selectedVariantNames)
  const [publishState, setPublishState] = useState<
    {status: 'publishing'; publishRevision: string | undefined} | {status: 'published'} | null
  >(null)

  const {changesOpen, documentId, documentType, value, targetDocumentState} = useDocumentEditor()
  // The scope of the document targeted by the selected perspective (undefined when the target is
  // still resolving or the draft/published pair applies). While resolving, the action is disabled
  // below instead of silently operating on the base pair.
  const isTargetReady = targetDocumentState.status === 'ready'
  const scopeId = getTargetScopeId(targetDocumentState)
  const isVariantTarget = isTargetReady && targetDocumentState.variant !== undefined
  const siblings = getTargetSiblings(targetDocumentState)
  // Publish-state timestamps and completion tracking live on the current lane's published sibling.
  // (While the target is resolving, the action is disabled below.)
  const publishedInfo = siblings?.published
  // we use this to "schedule" publish after pending tasks (e.g. validation and sync) has completed
  const [publishScheduled, setPublishScheduled] = useState<boolean>(false)

  const {publish} = useDocumentOperation(id, type, getPairTarget(targetDocumentState))
  const validationStatus = useValidationStatus(value._id, type, {listener: 'document'})
  useSetImmediateValidation(value._id, type, !release, {
    enabled: publishScheduled,
    listener: 'document',
  })
  const syncState = useSyncState(id, type, scopeId)
  const editState = useEditState(documentId, documentType, 'default', scopeId)
  const {t} = useTranslation(documentEditorLocaleNamespace)

  const revision = (editState?.version || editState?.draft || editState?.published || {})._rev
  const toast = useToast()

  const hasValidationErrors = validationStatus.validation.some(isValidationErrorMarker)

  const isSyncing = syncState.isSyncing
  const isValidating = validationStatus.isValidating
  const [permissions, isPermissionsLoading] = useDocumentPairPermissions({
    id,
    type,
    version: scopeId,
    permission: 'publish',
    listener: 'document',
  })

  const currentUser = useCurrentUser()

  const title = publish.disabled
    ? getDisabledReason(publish.disabled, publishedInfo?._updatedAt, t) || ''
    : hasValidationErrors
      ? t('action.publish.validation-issues.tooltip')
      : ''

  const currentPublishRevision = publishedInfo?._rev

  const telemetry = useTelemetry()

  const doPublish = useCallback(() => {
    publish.execute(isVariantTarget ? {publishedRevisionId: currentPublishRevision} : undefined)
    telemetry.log(PublishButtonClicked, {documentId: id, stage: 'started'})
    setPublishState({status: 'publishing', publishRevision: currentPublishRevision})
  }, [publish, isVariantTarget, currentPublishRevision, telemetry, id])

  useEffect(() => {
    // make sure the validation status is about the current revision and not an earlier one
    const validationComplete =
      !validationStatus.isValidating && validationStatus.revision === revision

    if (!publishScheduled || isSyncing || !validationComplete) {
      return
    }

    if (!hasValidationErrors) {
      // oxlint-disable-next-line react/set-state-in-effect -- pre-existing violation, to be fixed in a follow-up
      doPublish()
    } else {
      // User tried to publish before validation was complete
      toast.push({
        title: t('action.publish.validation-issues-toast.title'),
        description: t('action.publish.validation-issues-toast.description'),
        status: 'error',
      })
    }
    setPublishScheduled(false)
  }, [
    isSyncing,
    doPublish,
    hasValidationErrors,
    publishScheduled,
    validationStatus.revision,
    revision,
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- pre-existing violation, to be fixed in a follow-up
    isValidating,
    validationStatus.isValidating,
    toast,
    t,
  ])

  useEffect(() => {
    const didPublish =
      // All we need to check here is for the revision of the current published document
      // to be different from what it was at the time of publish
      // a successful publish will always lead to a new published revision
      publishState?.status === 'publishing' &&
      currentPublishRevision !== publishState.publishRevision

    if (didPublish) {
      telemetry.log(PublishButtonClicked, {documentId: id, stage: 'completed'})
    }

    const nextState = didPublish ? PUBLISHED_STATE : null
    const delay = didPublish ? 200 : 4000
    const timer = setTimeout(() => {
      if (
        publishState?.status === 'publishing' &&
        currentPublishRevision === publishState.publishRevision
      ) {
        telemetry.log(PublishButtonClicked, {documentId: id, stage: 'failed'})
      }
      setPublishState(nextState)
    }, delay)
    return () => clearTimeout(timer)
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- pre-existing violation, to be fixed in a follow-up
  }, [changesOpen, publishState, currentPublishRevision, telemetry, id])

  const isWaitingToPublish = Boolean(
    (draft || version) &&
    (publishScheduled || editState?.transactionSyncLock?.enabled || isPermissionsLoading),
  )

  useEffect(() => {
    if (!isWaitingToPublish) return undefined
    telemetry.log(PublishButtonDisabledStart, {
      documentId: id,
      isRemoteEvent: editState?.transactionSyncLock?.enabled,
    })
    return () => {
      telemetry.log(PublishButtonDisabledComplete, {
        documentId: id,
        isRemoteEvent: editState?.transactionSyncLock?.enabled,
      })
    }
  }, [isWaitingToPublish, telemetry, id, editState?.transactionSyncLock?.enabled])

  const publishedImmediately = !draft?._createdAt
  const previouslyPublished = Boolean(publishedInfo)
  const shouldSetPublishScheduled =
    isSyncing || isValidating || validationStatus.revision !== revision

  // This value flips on every keystroke (`isSyncing`), so it lives in a ref to keep `handle`
  // stable; the hook collection compares the action description by reference for functions.
  const shouldSetPublishScheduledRef = useRef(shouldSetPublishScheduled)
  useEffect(() => {
    shouldSetPublishScheduledRef.current = shouldSetPublishScheduled
  }, [shouldSetPublishScheduled])

  const handle = useCallback(() => {
    telemetry.log(DocumentPublished, {
      publishedImmediately,
      previouslyPublished,
      isVariant: isVariantTarget,
    })
    if (shouldSetPublishScheduledRef.current) {
      setPublishScheduled(true)
    } else {
      doPublish()
    }
  }, [
    publishedImmediately,
    previouslyPublished,
    isVariantTarget,
    telemetry,
    setPublishScheduled,
    doPublish,
  ])

  return useMemo(() => {
    if (isPublishedPerspective(selectedPerspective)) {
      // never show publish action on a published document
      return null
    }

    if (release && version) {
      // release versions are not publishable by this action, they should be published as part of a release
      return null
    }

    // `liveEdit` forced by the selected variant's version slot, not by the schema.
    const isForcedLiveEdit = Boolean(liveEdit && !liveEditSchemaType && selectedVariantName)
    // Publishing a variant's draft removes the draft before its published copy has been observed,
    // so for a moment the variant has neither. While our own publish is in flight (or just done)
    // skip the live-edit early returns below and fall through to the in-progress state, otherwise
    // the action would return nothing and hand the primary slot to the next action.
    const isOwnPublishInFlight = isForcedLiveEdit && publishState !== null

    if (
      liveEdit &&
      !version &&
      !liveEditSchemaType &&
      selectedVariantName &&
      previouslyPublished &&
      !isOwnPublishInFlight
    ) {
      // A variant that is published but not yet drafted: `liveEdit` is forced by the variant's
      // version slot, not by the schema. Show what a base document that is published with no draft
      // shows, a disabled Publish, so the action does not vanish and hand the primary slot to the
      // next action. UnpublishAction checks `liveEditSchemaType` for the same reason.
      return {
        tone: 'default',
        icon: PublishIcon,
        label: t('action.publish.label'),
        title: getDisabledReason('ALREADY_PUBLISHED', publishedInfo?._updatedAt, t),
        disabled: true,
      }
    }

    if (liveEdit && !version && !isOwnPublishInFlight) {
      // disable publish if liveEdit is true and we're not on a version
      // e.g. if liveEdit is true and we have a version, we want to allow publish
      // note that liveEdit is "forced" on version documents as a hack of sorts
      return null
    }

    /**
     * When draft is null, if not a published or version document
     * then it means the draft is yet to be saved - in this case don't disabled
     * the publish button due to ALREADY_PUBLISHED reason
     *
     * Skipped when a variant is selected: the base published document says nothing about the
     * variant's publish state (the store-level disabled reasons and target guards apply instead).
     */
    if (published && !draft && !version && !selectedVariantName) {
      return {
        tone: 'default',
        icon: PublishIcon,
        label: t('action.publish.label'),
        title: getDisabledReason('ALREADY_PUBLISHED', published?._updatedAt, t),
        disabled: true,
      }
    }

    if (!isPermissionsLoading && !permissions?.granted) {
      return {
        tone: 'default',
        icon: PublishIcon,
        label: t('action.publish.label'),
        title: (
          <InsufficientPermissionsMessage context="publish-document" currentUser={currentUser} />
        ),
        disabled: true,
      }
    }

    const disabled = Boolean(
      publishScheduled ||
      editState?.transactionSyncLock?.enabled ||
      publishState?.status === 'publishing' ||
      publishState?.status === 'published' ||
      hasValidationErrors ||
      publish.disabled ||
      !isTargetReady,
    )

    return {
      disabled: disabled || isPermissionsLoading,
      tone: 'default',
      label:
        publishState?.status === 'published'
          ? t('action.publish.published.label')
          : publishScheduled
            ? t('action.publish.validation-in-progress.label')
            : publishState?.status === 'publishing'
              ? t('action.publish.running.label')
              : t('action.publish.draft.label'),
      // @todo: Implement loading state, to show a `<Button loading />` state
      // loading: publishScheduled || publishState === 'publishing',
      icon: PublishIcon,
      title: publishScheduled
        ? t('action.publish.waiting')
        : publishState?.status === 'published' || publishState?.status === 'publishing'
          ? null
          : title,
      shortcut: disabled || publishScheduled ? null : 'Ctrl+Alt+P',
      onHandle: handle,
    }
  }, [
    selectedPerspective,
    selectedVariantName,
    release,
    liveEdit,
    liveEditSchemaType,
    publishedInfo?._updatedAt,
    previouslyPublished,
    version,
    draft,
    published,
    isPermissionsLoading,
    permissions?.granted,
    publishScheduled,
    editState?.transactionSyncLock?.enabled,
    publishState,
    hasValidationErrors,
    publish.disabled,
    isTargetReady,
    t,
    title,
    handle,
    currentUser,
  ])
}

usePublishAction.action = 'publish'
usePublishAction.displayName = 'PublishAction'
