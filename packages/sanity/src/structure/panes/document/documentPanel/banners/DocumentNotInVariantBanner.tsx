import {InfoOutlineIcon} from '@sanity/icons/InfoOutline'
import {useToast} from '@sanity/ui/toast'
import {useCallback, useState} from 'react'
import {usePerspective} from 'sanity'
import {Translate, useTranslation} from 'sanity/i18n'
import {useRouter} from 'sanity/router'
import {Text} from 'ui5'

import {useConditionalToast} from '../../../../../core/hooks/useConditionalToast'
import {getDefaultVariant} from '../../../../../core/perspective/getDefaultVariant'
import {useSetPerspective} from '../../../../../core/perspective/useSetPerspective'
import {useDocumentVersions} from '../../../../../core/releases/hooks/useDocumentVersions'
import {RELEASES_INTENT} from '../../../../../core/releases/plugin'
import {isReleaseDocument} from '../../../../../core/releases/store/types'
import {getReleaseIdFromReleaseDocumentId} from '../../../../../core/releases/util/getReleaseIdFromReleaseDocumentId'
import {getReleaseTone} from '../../../../../core/releases/util/getReleaseTone'
import {isDraftPerspective} from '../../../../../core/releases/util/util'
import {isAgentBundleName} from '../../../../../core/store/agent/createAgentBundlesStore'
import {useVariantDocumentOperations} from '../../../../../core/variants/hooks/useVariantDocumentOperations'
import {getVariantTitle} from '../../../../../core/variants/tool/util'
import {usePaneRouter} from '../../../../components/paneRouter/usePaneRouter'
import {structureLocaleNamespace} from '../../../../i18n'
import {DOCUMENT_GROUP_INSPECTOR_NAME} from '../../constants'
import {useDocumentPane} from '../../useDocumentPane'
import {Banner} from './Banner'
import {findVariantCreateBaseDocument} from './findVariantCreateBaseDocument'
import {type VariantBannerCase} from './getVariantBannerCase'
import {DraftsBadge, ReleaseBadge, VariantBadge} from './VariantBannerChips'

// Once the create action resolves, there's a short delay before the new variant-scoped version
// propagates and this banner unmounts. Surface a toast if that window exceeds this threshold.
const TOAST_DELAY = 1000

type VariantDocumentCreateStatus = 'idle' | 'in-progress' | 'success' | 'failed'

/** The cases this banner draws: the selected variant exists but has no version in the perspective in view. */
export type NotInVariantBannerCase = Extract<
  VariantBannerCase,
  {kind: 'create' | 'create-in-drafts' | 'switch-to-drafts' | 'locked-release'}
>

const chips = {VariantBadge, ReleaseBadge, DraftsBadge}

/**
 * The selected variant has no version in the perspective in view (see `getVariantBannerCase`).
 * Neutral with the info icon, as the release banners; the variant chip carries the purple.
 */
export function DocumentNotInVariantBanner({bannerCase}: {bannerCase: NotInVariantBannerCase}) {
  const {t} = useTranslation(structureLocaleNamespace)
  const {t: tCore} = useTranslation()
  const {value, documentId, schemaType} = useDocumentPane()
  const {params} = usePaneRouter()
  const {selectedPerspective, selectedVariants} = usePerspective()
  const selectedVariant = getDefaultVariant(selectedVariants)
  const {versions} = useDocumentVersions({documentId})
  const setPerspective = useSetPerspective()
  const {navigateIntent} = useRouter()

  const {createVariantDocument} = useVariantDocumentOperations()
  const [status, setStatus] = useState<VariantDocumentCreateStatus>('idle')
  const toast = useToast()

  const variantTitle = selectedVariant ? getVariantTitle(selectedVariant) : ''
  const release = isReleaseDocument(selectedPerspective) ? selectedPerspective : undefined
  const releaseTitle = release
    ? release.metadata?.title || tCore('release.placeholder-untitled-release')
    : typeof selectedPerspective === 'string'
      ? selectedPerspective
      : ''

  // Published, with no draft of the variant: create the draft, then show it in Drafts.
  // Live-edit documents have no drafts sibling: create the variant-of-published even when the
  // studio is pinned to drafts. Release perspectives still target the release.
  const createPerspective =
    bannerCase.kind === 'create-in-drafts'
      ? 'drafts'
      : (bannerCase.kind === 'create' && bannerCase.perspective === 'published') ||
          (schemaType?.liveEdit && isDraftPerspective(selectedPerspective))
        ? 'published'
        : selectedPerspective

  const handleAddToVariant = useCallback(async () => {
    if (!selectedVariant) {
      return
    }

    setStatus('in-progress')
    try {
      if (!value._createdAt) {
        const {_id, _rev, _createdAt, _updatedAt, _system, ...document} = value
        // The document doesn't exists yet, so we can't use it's id as a base.
        // Instead, let's pass it as the initial value for the new document.
        await createVariantDocument({
          document: document,
          documentGroupId: documentId,
          variant: selectedVariant,
          selectedPerspective: createPerspective,
          location: 'not_in_variant_banner',
        })
      } else {
        const baseDocument = findVariantCreateBaseDocument({
          variant: selectedVariant,
          documentVersions: versions,
          fallback: {_id: value._id, _rev: value._rev},
        })

        await createVariantDocument({
          baseId: baseDocument._id,
          ifBaseRevisionId: baseDocument._rev,
          documentGroupId: documentId,
          variant: selectedVariant,
          selectedPerspective: createPerspective,
          location: 'not_in_variant_banner',
        })
      }
      setStatus('success')
      // The variant is a separate sticky param, so it stays selected in Drafts.
      if (bannerCase.kind === 'create-in-drafts') setPerspective('drafts')
    } catch (err) {
      toast.push({
        status: 'error',
        closable: true,
        title: t('banners.variant.error.title'),
        description: t('banners.variant.error.description', {
          message: err instanceof Error ? err.message : String(err),
        }),
      })
      setStatus('failed')
    }
  }, [
    bannerCase.kind,
    createVariantDocument,
    documentId,
    value,
    selectedVariant,
    createPerspective,
    setPerspective,
    setStatus,
    t,
    toast,
    versions,
  ])

  useConditionalToast({
    status: 'info',
    id: 'add-document-to-variant',
    // The create-in-drafts case navigates away, so it never waits here.
    enabled: status === 'success' && bannerCase.kind === 'create',
    delay: TOAST_DELAY,
    closable: true,
    title: t('banners.variant.waiting.title'),
    description: t('banners.variant.waiting.description'),
  })

  const busy = status === 'in-progress' || status === 'success'
  // While the document inventory is open, its own Create variant button is the view's one filled
  // button, so the banner's Create variant gives way to it: the sentence drops its instruction and
  // points to the inventory instead. Add to release is not in the inventory, so it never gives way.
  const isDocumentInventoryOpen = params?.inspect === DOCUMENT_GROUP_INSPECTOR_NAME
  const offersCreateVariant =
    bannerCase.kind === 'create-in-drafts' ||
    (bannerCase.kind === 'create' && bannerCase.perspective !== 'release')
  const createVariantAction = isDocumentInventoryOpen
    ? undefined
    : {
        text: t('banners.variant.action.add-to-variant'),
        // A filled action: Banner draws it as the default primary; the variant chip carries the purple.
        mode: 'default' as const,
        disabled: busy,
        onClick: handleAddToVariant,
      }

  let i18nKey: string
  let action: Parameters<typeof Banner>[0]['action']
  switch (bannerCase.kind) {
    case 'create':
      if (bannerCase.perspective === 'drafts') {
        i18nKey = isDocumentInventoryOpen
          ? 'banners.variant.statement.no-draft'
          : 'banners.variant.not-in-variant-drafts'
        action = createVariantAction
      } else if (bannerCase.perspective === 'published') {
        i18nKey = isDocumentInventoryOpen
          ? 'banners.variant.statement.no-published-version'
          : 'banners.variant.not-in-variant-published'
        action = createVariantAction
      } else {
        // In an open release the action adds the variant's version to the release, so it is Add
        // to release, as on the not-in-release banner, and the button is the instruction.
        i18nKey =
          release?.metadata?.releaseType === 'asap'
            ? 'banners.variant.statement.no-release-version-asap'
            : release?.metadata?.releaseType === 'undecided'
              ? 'banners.variant.statement.no-release-version-undecided'
              : 'banners.variant.statement.no-release-version'
        action = {
          text: isAgentBundleName(selectedPerspective)
            ? t('banners.release.action.add-to-bundle')
            : t('banners.release.action.add-to-release'),
          mode: 'default',
          disabled: busy,
          onClick: handleAddToVariant,
        }
      }
      break
    case 'create-in-drafts':
      i18nKey = isDocumentInventoryOpen
        ? 'banners.variant.statement.no-published-version'
        : 'banners.variant.not-in-variant-published-create-in-drafts'
      action = createVariantAction
      break
    case 'switch-to-drafts':
      i18nKey = 'banners.variant.not-in-variant-published-switch-to-drafts'
      action = {
        text: t('banners.variant.action.switch-to-drafts'),
        mode: 'default',
        onClick: () => setPerspective('drafts'),
      }
      break
    case 'locked-release':
      i18nKey = 'banners.variant.not-in-variant-locked-release'
      // Nothing can be added to a scheduled release: the way to add a version is to unschedule it, in the Releases tool.
      action = release
        ? {
            text: t('banners.variant.action.open-release'),
            mode: 'default',
            onClick: () =>
              navigateIntent(RELEASES_INTENT, {id: getReleaseIdFromReleaseDocumentId(release._id)}),
          }
        : undefined
      break
    default: {
      const unhandled: never = bannerCase
      throw new Error(`Unhandled variant banner case: ${JSON.stringify(unhandled)}`)
    }
  }

  return (
    <Banner
      truncateChips
      tone="neutral"
      icon={InfoOutlineIcon}
      content={
        <Text
          size={1}
          as="div"
          trim={true}
          data-testid="document-not-in-variant-banner"
          data-case={bannerCase.kind}
        >
          <Translate
            i18nKey={i18nKey}
            t={t}
            values={{
              variantTitle,
              releaseTitle,
              draftsTitle: tCore('release.chip.global.drafts'),
            }}
            components={chips}
            componentProps={{
              variantLead: t('banners.variant.lead.variant'),
              // An agent bundle is a bundle; anything else, a release still loading included, is a
              // release. The same check as the action's label and the not-in-release banner.
              releaseLead: isAgentBundleName(selectedPerspective)
                ? t('banners.release.lead.bundle')
                : t('banners.release.lead.release'),
              releaseTone: getReleaseTone(selectedPerspective),
              // The Draft pill's orange, not core's grey drafts tone
              draftsTone: 'caution' as const,
            }}
          />
          {isDocumentInventoryOpen && offersCreateVariant ? (
            <>
              {' '}
              <span data-testid="document-not-in-variant-banner-hand-off">
                {t('banners.variant.finish-in-document-inventory')}
              </span>
            </>
          ) : null}
        </Text>
      }
      action={action}
    />
  )
}
