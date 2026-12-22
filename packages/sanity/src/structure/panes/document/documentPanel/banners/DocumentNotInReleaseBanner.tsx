import {InfoOutlineIcon} from '@sanity/icons/InfoOutline'
import {type ButtonTone} from '@sanity/ui'
import {useToast} from '@sanity/ui/toast'
import {useCallback, useEffect, useState} from 'react'
import {type SystemBundle, type TargetPerspective, usePerspective, useWorkspace} from 'sanity'
import {Translate, useTranslation} from 'sanity/i18n'
import {Text, type TextProps} from 'ui5'

import {useConditionalToast} from '../../../../../core/hooks/useConditionalToast'
import {ReleaseTitle} from '../../../../../core/releases/components/ReleaseTitle'
import {VersionInlineBadge} from '../../../../../core/releases/components/VersionInlineBadge'
import {useVersionOperations} from '../../../../../core/releases/hooks/useVersionOperations'
import {LATEST} from '../../../../../core/releases/util/const'
import {getReleaseIdFromReleaseDocumentId} from '../../../../../core/releases/util/getReleaseIdFromReleaseDocumentId'
import {getReleaseTone} from '../../../../../core/releases/util/getReleaseTone'
import {isGoingToUnpublish} from '../../../../../core/releases/util/isGoingToUnpublish'
import {isAgentBundleName} from '../../../../../core/store/agent/createAgentBundlesStore'
import {isNewDocument} from '../../../../../core/store/document/isNewDocument'
import {isSystemBundle} from '../../../../../core/util/draftUtils'
import {structureLocaleNamespace} from '../../../../i18n'
import {useDatasetWriteErrorToast} from '../../useDatasetWriteErrorToast'
import {useDocumentPane} from '../../useDocumentPane'
import {BannerAction} from './Banner'
import {isScheduledRelease} from './bannerConditions'
import {type DocumentBannerDescription} from './types'

// How long to wait after user hit the "Add to release"-button before displaying the "waiting…" toast
const TOAST_DELAY = 1000

type VersionCreateState = {
  status: 'creating' | 'created'
  lastUpdate: Date
}

type CurrentRelease = Exclude<TargetPerspective, SystemBundle>

function VersionBadge({
  children,
  currentRelease,
  fallbackTitle,
  lead,
}: {
  children?: React.ReactNode
  currentRelease?: CurrentRelease
  fallbackTitle?: string
  /** The type word before the chip ("release"), kept next to the chip's first word. */
  lead?: string
}) {
  const tone = getReleaseTone(currentRelease ?? LATEST)
  const badge =
    typeof currentRelease === 'string' || !currentRelease ? (
      <VersionInlineBadge $tone={tone}>{children}</VersionInlineBadge>
    ) : (
      <ReleaseTitle title={currentRelease.metadata?.title} fallback={fallbackTitle ?? ''}>
        {() => <VersionInlineBadge $tone={tone}>{children}</VersionInlineBadge>}
      </ReleaseTitle>
    )
  if (!lead) return badge
  // A no-break space ties the lead to the start of the chip; the chip itself can still wrap, so a long release name never overflows the text column.
  return (
    <>
      {lead}&nbsp;{badge}
    </>
  )
}

/** A release (or bundle) is selected, and the document has no version in it. */
export function useDocumentNotInReleaseBanner(): DocumentBannerDescription | null {
  const {t} = useTranslation(structureLocaleNamespace)
  const {t: tCore} = useTranslation()
  const {displayed, editState, ready, targetDocumentState, value} = useDocumentPane()
  const {selectedPerspective, selectedPerspectiveName} = usePerspective()
  // With Variants off the banner keeps its earlier release tint, copy and button tone
  const variantsEnabled = Boolean(useWorkspace().beta?.variants?.enabled)

  const hasDocumentInRelease =
    targetDocumentState.status === 'ready' && Boolean(targetDocumentState.targetDocument)

  if (
    isSystemBundle(selectedPerspective) ||
    !displayed?._id ||
    !selectedPerspectiveName ||
    hasDocumentInRelease ||
    !ready ||
    isNewDocument(editState) !== false ||
    (editState?.version && isGoingToUnpublish(editState.version))
  ) {
    return null
  }

  const currentRelease: CurrentRelease = selectedPerspective
  const scheduled = isScheduledRelease(currentRelease)
  const tone = getReleaseTone(currentRelease ?? LATEST)
  const releaseTitle =
    typeof currentRelease === 'string'
      ? currentRelease
      : currentRelease?.metadata?.title || tCore('release.placeholder-untitled-release')
  // Adding to a scheduled release is not allowed
  const action = scheduled ? undefined : (
    <AddToReleaseAction
      documentId={value._id}
      currentRelease={currentRelease}
      tone={variantsEnabled ? undefined : tone}
    />
  )

  if (!variantsEnabled) {
    return {
      tone,
      content: (
        <Text size={1} as="div" trim={true} tone={tone as TextProps['tone']}>
          <Translate
            i18nKey="banners.release.not-in-release"
            t={t}
            values={{
              title: releaseTitle,
            }}
            components={{VersionBadge}}
            componentProps={{
              currentRelease,
              fallbackTitle: tCore('release.placeholder-untitled-release'),
            }}
          />
        </Text>
      ),
      action,
    }
  }

  return {
    // Neutral with the info icon, as every release banner; the chip carries the release's colour.
    tone: 'neutral',
    icon: InfoOutlineIcon,
    content: (
      <Text size={1} as="div" trim={true}>
        <Translate
          // One sentence for every release type. A scheduled release is locked, so it drops the "yet".
          i18nKey={
            scheduled
              ? 'banners.release.not-in-release-scheduled'
              : 'banners.release.not-in-release-yet'
          }
          t={t}
          values={{
            title: releaseTitle,
          }}
          components={{VersionBadge}}
          componentProps={{
            currentRelease,
            fallbackTitle: tCore('release.placeholder-untitled-release'),
            // The kind before the chip, by the same check as the action's label: an agent bundle
            // is a bundle; anything else, including a release still loading, is a release
            lead: isAgentBundleName(currentRelease)
              ? t('banners.release.lead.bundle')
              : t('banners.release.lead.release'),
          }}
        />
      </Text>
    ),
    action,
  }
}

/**
 * Adds the document to the release. Always the filled default primary with Variants on, whether
 * or not the document inventory is open: it is the view's one filled button, and the inventory's
 * Create variant steps down to a secondary button while it shows.
 */
function AddToReleaseAction({
  documentId,
  currentRelease,
  tone,
}: {
  documentId: string
  currentRelease: CurrentRelease
  tone: ButtonTone | undefined
}) {
  const {t} = useTranslation(structureLocaleNamespace)
  const {createVersion} = useVersionOperations()
  const isAnonymousBundle = typeof currentRelease === 'string'
  const [versionCreateState, setVersionCreateState] = useState<VersionCreateState | undefined>()
  const toast = useToast()
  const pushDatasetWriteError = useDatasetWriteErrorToast()
  const handleAddToRelease = useCallback(async () => {
    if (isAnonymousBundle || currentRelease._id) {
      setVersionCreateState({status: 'creating', lastUpdate: new Date()})

      const bundleId = isAnonymousBundle
        ? currentRelease
        : getReleaseIdFromReleaseDocumentId(currentRelease._id)

      try {
        await createVersion(bundleId, documentId)
        setVersionCreateState({status: 'created', lastUpdate: new Date()})
      } catch (err) {
        if (!pushDatasetWriteError(err)) {
          toast.push({
            status: 'error',
            closable: true,
            title: t('banners.release.error.title'),
            description: t('banners.release.error.description', {message: err.message}),
          })
        }
        // Note: we only want to reset pending state in case of failure, not unconditionally the request completes (i.e. in a finally clause)
        // this is because the UI won't reflect that the document was successfully added to the release until we get the result back over the listener
        // once the listener event that adds the document to the release arrives the UI knows that a version exists,
        // and this banner will not be rendered anymore
        setVersionCreateState(undefined)
      }
    }
  }, [
    createVersion,
    currentRelease,
    isAnonymousBundle,
    documentId,
    t,
    toast,
    pushDatasetWriteError,
  ])

  const now = useCurrentTime(200)

  useConditionalToast({
    status: 'info',
    id: 'add-document-to-release',
    enabled: Boolean(
      versionCreateState?.status === 'created' &&
      now.getTime() - versionCreateState.lastUpdate.getTime() > TOAST_DELAY,
    ),
    closable: true,
    title: t('banners.release.waiting.title'),
    description: t('banners.release.waiting.description'),
  })

  return (
    <BannerAction
      text={
        isAgentBundleName(currentRelease)
          ? t('banners.release.action.add-to-bundle')
          : t('banners.release.action.add-to-release')
      }
      tone={tone}
      disabled={Boolean(versionCreateState)}
      onClick={handleAddToRelease}
      mode="default"
    />
  )
}

function useCurrentTime(updateIntervalMs: number): Date {
  const [currentTime, setCurrentTime] = useState(() => new Date())
  useEffect(() => {
    const intervalId = setInterval(() => {
      setCurrentTime(new Date())
    }, updateIntervalMs)
    return () => clearInterval(intervalId)
  }, [updateIntervalMs])
  return currentTime
}
