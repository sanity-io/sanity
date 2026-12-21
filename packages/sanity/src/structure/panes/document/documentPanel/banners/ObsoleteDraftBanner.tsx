import {type SanityDocument} from '@sanity/client'
import {ErrorOutlineIcon} from '@sanity/icons/ErrorOutline'
import {useTelemetry} from '@sanity/telemetry/react'
import {useCallback, useState} from 'react'
import {type ObjectSchemaType, usePerspective, useWorkspace} from 'sanity'
import {Translate, useTranslation} from 'sanity/i18n'
import {Text} from 'ui5'

import {useDiffView} from '../../../../../core/diffView/hooks/useDiffView'
import {useDocumentOperation} from '../../../../../core/hooks/useDocumentOperation'
import {getTargetSiblings} from '../../../../../core/hooks/useTargetDocumentState'
import {getDefaultVariant} from '../../../../../core/perspective/getDefaultVariant'
import {
  DISCARD_CHANGES_DISABLED_REASON,
  PUBLISH_DISABLED_REASON,
} from '../../../../../document-editor/actions/documentActions/operationDisabledReasons'
import {type DocumentBannerDescription} from '../../../../../document-editor/banners/types'
import {Button} from '../../../../../ui-components/button/Button'
import {hasObsoleteDraft} from '../../../../hasObsoleteDraft'
import {structureLocaleNamespace} from '../../../../i18n'
import {useDocumentPane} from '../../useDocumentPane'
import {ResolvedLiveEdit} from './__telemetry__/DraftLiveEditBanner.telemetry'
import {useIsFormView} from './bannerConditions'

/**
 * A draft is left over while the draft model is off, or for a live-edit type (base or
 * variant-scoped). Publish or discard it to go on editing. Not shown while a release is selected.
 */
export function useObsoleteDraftBanner(): DocumentBannerDescription | null {
  const {t} = useTranslation(structureLocaleNamespace)
  const {displayed, documentId, schemaType, targetDocumentState} = useDocumentPane()
  const {selectedReleaseId} = usePerspective()
  const workspace = useWorkspace()
  const isFormView = useIsFormView()

  const obsoleteDraft = hasObsoleteDraft({targetDocumentState, workspace, schemaType})
  const draftId = getTargetSiblings(targetDocumentState)?.draft?._id

  if (!isFormView || selectedReleaseId || !obsoleteDraft.result || !draftId) return null

  const isEditBlocking = obsoleteDraft.reason === 'LIVE_EDIT_ACTIVE'
  const i18nKey = isEditBlocking
    ? 'banners.live-edit-draft-banner.text'
    : 'banners.obsolete-draft.draft-model-inactive.text'

  return {
    icon: ErrorOutlineIcon,
    testId: 'live-edit-type-banner',
    content: (
      <Text size={1} weight="medium" as="div" trim={true}>
        <Translate t={t} i18nKey={i18nKey} values={{schemaType: schemaType.title}} />
      </Text>
    ),
    actions: (
      <ObsoleteDraftActions
        displayed={displayed}
        documentId={documentId}
        draftId={draftId}
        schemaType={schemaType}
        isEditBlocking={isEditBlocking}
      />
    ),
  }
}

interface ObsoleteDraftActionsProps {
  displayed: Partial<SanityDocument> | null
  documentId: string
  /** The leftover draft. */
  draftId: string
  schemaType: ObjectSchemaType
  /**
   * Whether the user is blocked from editing the document while an obsolete draft exists.
   */
  isEditBlocking: boolean
}

/** Compare, publish or discard the leftover draft. */
function ObsoleteDraftActions({
  displayed,
  documentId,
  draftId,
  schemaType,
  isEditBlocking,
}: ObsoleteDraftActionsProps) {
  const {t} = useTranslation(structureLocaleNamespace)
  // Not reset on success: the draft goes away then, and this banner with it
  const [actionRequested, setActionRequested] = useState<'publish' | 'discard'>()
  const telemetry = useTelemetry()
  // With Variants on, Publish is the neutral default primary and Compare and Discard are ghost;
  // with Variants off they keep their earlier tones (green Publish, filled caution Discard)
  const variantsEnabled = Boolean(useWorkspace().beta?.variants?.enabled)
  const {selectedVariants} = usePerspective()
  const selectedVariant = getDefaultVariant(selectedVariants)
  const {targetDocumentState} = useDocumentPane()
  const siblings = getTargetSiblings(targetDocumentState)
  const publishedId = siblings?.published?._id
  const isPublishing = actionRequested === 'publish'
  const isDiscarding = actionRequested === 'discard'
  // Variant leftover drafts pass `pairTarget` so publish/discard hit the variant draft. Base
  // live-edit leftovers omit it and operate on the draft/published pair.
  const target = selectedVariant
    ? siblings?.draft?._system.scopeId
      ? ({
          kind: 'variant',
          scopeId: siblings.draft._system.scopeId,
          variantId: selectedVariant._id,
        } as const)
      : ({kind: 'target-missing', variantId: selectedVariant._id} as const)
    : undefined

  const {publish, discardChanges} = useDocumentOperation(documentId, displayed?._type || '', target)
  // Publishing the leftover draft is how this banner resolves a live-edit mismatch, so the
  // operation's live-edit reason does not block it here.
  const publishDisabled = publish.disabled === 'LIVE_EDIT_ENABLED' ? false : publish.disabled
  const publishDisabledReason = publishDisabled
    ? t(PUBLISH_DISABLED_REASON[publishDisabled])
    : undefined
  const discardDisabledReason = discardChanges.disabled
    ? t(DISCARD_CHANGES_DISABLED_REASON[discardChanges.disabled])
    : undefined

  const handlePublish = useCallback(async () => {
    if (publishDisabled) {
      return
    }
    setActionRequested('publish')
    telemetry.log(ResolvedLiveEdit, {liveEditResolveType: 'publish'})

    const outcome = await publish.executeAsync()
    if (outcome.type !== 'success') setActionRequested(undefined)
  }, [publish, publishDisabled, telemetry])

  const handleDiscard = useCallback(async () => {
    if (discardChanges.disabled) {
      return
    }
    setActionRequested('discard')
    telemetry.log(ResolvedLiveEdit, {liveEditResolveType: 'discard'})

    const outcome = await discardChanges.executeAsync()
    if (outcome.type !== 'success') setActionRequested(undefined)
  }, [discardChanges, telemetry])

  const diffView = useDiffView()

  const compareDraft = () => {
    if (!publishedId || diffView === null) {
      return
    }
    diffView.navigateDiffView({
      mode: 'version',
      previousDocument: {type: schemaType.name, id: publishedId},
      nextDocument: {type: schemaType.name, id: draftId},
    })
  }

  return (
    <>
      {diffView !== null && (
        <Button
          text={t('banners.obsolete-draft.actions.compare-draft.text')}
          mode="ghost"
          disabled={!publishedId || Boolean(actionRequested)}
          tooltipProps={{
            content: t('banners.obsolete-draft.actions.compare-draft.tooltip'),
            disabled: Boolean(publishedId),
          }}
          onClick={compareDraft}
        />
      )}
      <Button
        onClick={handlePublish}
        text={t('banners.obsolete-draft.actions.publish-draft.text')}
        disabled={Boolean(actionRequested) || Boolean(publishDisabled)}
        tooltipProps={
          publishDisabledReason
            ? {content: publishDisabledReason}
            : isEditBlocking
              ? {content: t('banners.live-edit-draft-banner.publish.tooltip')}
              : undefined
        }
        loading={isPublishing}
        // Variants on: the neutral default primary. Off: green, as before
        tone={variantsEnabled ? 'default' : 'positive'}
      />
      <Button
        onClick={handleDiscard}
        disabled={Boolean(actionRequested) || Boolean(discardChanges.disabled)}
        text={t('banners.obsolete-draft.actions.discard-draft.text')}
        tooltipProps={
          discardDisabledReason
            ? {content: discardDisabledReason}
            : isEditBlocking
              ? {content: t('banners.live-edit-draft-banner.discard.tooltip')}
              : undefined
        }
        loading={isDiscarding}
        // Variants on: ghost (secondary). Off: filled, as before
        mode={variantsEnabled ? 'ghost' : undefined}
        tone="caution"
      />
    </>
  )
}
