import {LinkIcon} from '@sanity/icons/Link'
import {ShareIcon} from '@sanity/icons/Share'
import {TargetIcon} from '@sanity/icons/Target'
import {useTelemetry} from '@sanity/telemetry/react'
import {useToast} from '@sanity/ui/toast'
import {useCallback, useMemo} from 'react'
import {usePerspective} from 'sanity'
import {useTranslation} from 'sanity/i18n'
import {useRouter} from 'sanity/router'

import {useStudioUrl} from '../../../../../core/hooks/useStudioUrl'
import {
  getTargetSiblings,
  useTargetDocumentState,
} from '../../../../../core/hooks/useTargetDocumentState'
import {getDefaultVariant} from '../../../../../core/perspective/getDefaultVariant'
import {isReleaseDocument} from '../../../../../core/releases/store/types'
import {useAllReleases} from '../../../../../core/releases/store/useAllReleases'
import {getReleaseDocumentIdFromReleaseId} from '../../../../../core/releases/util/getReleaseDocumentIdFromReleaseId'
import {getDraftId} from '../../../../../core/util/draftUtils'
import {getDocumentVersionVariantId} from '../../../../../core/util/getDocumentVersionVariant'
import {isCardinalityOneRelease} from '../../../../../core/util/releaseUtils'
import {encodeVariantLinkParam} from '../../../../../core/variants/util/variantSelection'
import {Button} from '../../../../../ui-components/button/Button'
import {Menu} from '../../../../../ui-components/menu/Menu'
import {MenuButton} from '../../../../../ui-components/menuButton/MenuButton'
import {MenuItem} from '../../../../../ui-components/menuItem/MenuItem'
import {structureLocaleNamespace} from '../../../../i18n'
import {DocumentIDCopied, DocumentURLCopied} from '../../__telemetry__/documentPanes.telemetry'
import {useDocumentPaneInfo} from '../../useDocumentPaneInfo'

/**
 * Renders a dropdown button in the document panel header with two actions:
 * - Copy link to document (perspective-aware URL)
 * - Copy document ID (prefixed for versions/drafts, plain for published and live edit types)
 *
 * @internal
 */
export function CopyDocumentActions() {
  const {documentId, documentType, schemaType} = useDocumentPaneInfo()
  const targetDocumentState = useTargetDocumentState(documentId)
  const siblings = getTargetSiblings(targetDocumentState)
  const {selectedPerspective, selectedReleaseId, selectedPerspectiveName, selectedVariantNames} =
    usePerspective()
  const selectedVariantName = getDefaultVariant(selectedVariantNames)
  const {resolveIntentLink} = useRouter()
  const {buildIntentUrl} = useStudioUrl()
  const {t} = useTranslation(structureLocaleNamespace)
  const telemetry = useTelemetry()
  const {push: pushToast} = useToast()

  const {map: allReleases} = useAllReleases()

  // The perspective resolves only active releases, so a scheduled draft that is published,
  // archived or not yet loaded stays a bare name; look it up among all releases instead.
  const releaseName =
    selectedPerspectiveName && selectedPerspectiveName !== 'published'
      ? selectedPerspectiveName
      : undefined
  const selectedRelease = isReleaseDocument(selectedPerspective)
    ? selectedPerspective
    : releaseName && allReleases.get(getReleaseDocumentIdFromReleaseId(releaseName))
  const scheduledDraft =
    releaseName && selectedRelease && isCardinalityOneRelease(selectedRelease)
      ? releaseName
      : undefined

  const contextAwareDocumentId = useMemo(() => {
    if (scheduledDraft || selectedReleaseId) {
      return siblings?.version?._id
    }
    if (selectedPerspectiveName === 'published' || schemaType?.liveEdit) {
      return siblings?.published?._id
    }
    if (siblings?.draft) {
      return siblings.draft._id
    }
    // Published shown on the draft perspective: a creatable draft (default pseudo-draft, or a
    // missing variant whose published sibling advertises the draft id).
    if (!siblings?.published) {
      return undefined
    }
    const advertisedDraftId = siblings.published._system?.draft?._ref

    return getDocumentVersionVariantId(siblings.published)
      ? advertisedDraftId
      : getDraftId(documentId)
  }, [
    documentId,
    scheduledDraft,
    schemaType?.liveEdit,
    selectedPerspectiveName,
    selectedReleaseId,
    siblings,
  ])

  const handleCopyLink = useCallback(async () => {
    telemetry.log(DocumentURLCopied)

    const searchParams: [string, string][] =
      selectedReleaseId && !scheduledDraft ? [['perspective', selectedReleaseId]] : []

    if (selectedVariantName) {
      searchParams.push(['variant', encodeVariantLinkParam(selectedVariantName)])
    }

    const intentParams = {
      id: documentId,
      type: documentType,
      ...(scheduledDraft && {scheduledDraft}),
    }

    const intentLink = resolveIntentLink('edit', intentParams, searchParams)
    const copyUrl = buildIntentUrl(intentLink)

    await navigator.clipboard.writeText(copyUrl)
    pushToast({
      id: 'copy-document-url',
      status: 'info',
      title: t('panes.document-operation-results.operation-success_copy-url'),
    })
  }, [
    buildIntentUrl,
    documentId,
    documentType,
    pushToast,
    resolveIntentLink,
    scheduledDraft,
    selectedReleaseId,
    selectedVariantName,
    t,
    telemetry,
  ])

  const handleCopyId = useCallback(async () => {
    if (!contextAwareDocumentId) {
      return
    }
    telemetry.log(DocumentIDCopied)
    await navigator.clipboard.writeText(contextAwareDocumentId)
    pushToast({
      id: 'copy-document-id',
      status: 'info',
      title: t('panes.document-operation-results.operation-success_copy-id'),
    })
  }, [contextAwareDocumentId, pushToast, t, telemetry])

  if (!contextAwareDocumentId) {
    return null
  }

  return (
    <MenuButton
      id="copy-document-actions"
      button={
        <Button
          icon={ShareIcon}
          mode="bleed"
          tooltipProps={{content: t('action.copy-document-url.label')}}
          data-testid="copy-document-actions-button"
        />
      }
      menu={
        <Menu>
          <MenuItem
            icon={LinkIcon}
            onClick={handleCopyLink}
            text={t('action.copy-link-to-document.label')}
            data-testid="copy-link-to-document"
          />
          <MenuItem
            icon={TargetIcon}
            onClick={handleCopyId}
            text={t('action.copy-document-id.label')}
            data-testid="copy-document-id"
          />
        </Menu>
      }
      popover={{portal: true, placement: 'bottom-end'}}
    />
  )
}
