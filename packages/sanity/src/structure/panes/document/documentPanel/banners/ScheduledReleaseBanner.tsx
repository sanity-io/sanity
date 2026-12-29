import {LockIcon} from '@sanity/icons/Lock'
import {type ReleaseDocument, usePerspective, useWorkspace} from 'sanity'
import {Translate, useTranslation} from 'sanity/i18n'
import {Text, type TextProps} from 'ui5'

import {useTimeZone} from '../../../../../core/hooks/useTimeZone'
import {useFormatRelativeLocalePublishDate} from '../../../../../core/releases/hooks/useFormatRelativeLocalePublishDate'
import {LATEST} from '../../../../../core/releases/util/const'
import {getReleaseTone} from '../../../../../core/releases/util/getReleaseTone'
import {formatsPublishDateAsAbsolute} from '../../../../../core/releases/util/util'
import {usePauseToEditScheduledDraft} from '../../../../../core/singleDocRelease/hooks/usePauseToEditScheduledDraft'
import {CONTENT_RELEASES_TIME_ZONE_SCOPE} from '../../../../../core/studio/constants'
import {getVersionFromId} from '../../../../../core/util/draftUtils'
import {isCardinalityOneRelease} from '../../../../../core/util/releaseUtils'
import {useDocumentPane} from '../../useDocumentPane'
import {useDocumentTitle} from '../../useDocumentTitle'
import {BannerAction} from './Banner'
import {getDisplayedVariantTarget, isScheduledRelease} from './bannerConditions'
import {type DocumentBannerDescription} from './types'

/** The displayed version belongs to the selected release, which is scheduled and so locked. */
export function useScheduledReleaseBanner(): DocumentBannerDescription | null {
  const {displayed, targetDocumentState} = useDocumentPane()
  const {selectedPerspective, selectedReleaseId} = usePerspective()

  if (
    !isScheduledRelease(selectedPerspective) ||
    !displayed?._id ||
    (getVersionFromId(displayed._id) !== selectedReleaseId &&
      !getDisplayedVariantTarget(targetDocumentState, displayed))
  ) {
    return null
  }

  const tone = getReleaseTone(selectedPerspective ?? LATEST)

  return {
    tone,
    icon: LockIcon,
    testId: 'scheduled-release-banner',
    content: <ScheduledForPublishingText release={selectedPerspective} />,
    action: isCardinalityOneRelease(selectedPerspective) ? (
      <PauseToEditAction release={selectedPerspective} />
    ) : undefined,
  }
}

function ScheduledForPublishingText({release}: {release: ReleaseDocument}) {
  const {t: tCore} = useTranslation()
  const formatPublishDate = useFormatRelativeLocalePublishDate()
  const {timeZone} = useTimeZone(CONTENT_RELEASES_TIME_ZONE_SCOPE)
  const tone = getReleaseTone(release ?? LATEST)
  const i18nKey = formatsPublishDateAsAbsolute(release, timeZone.name)
    ? 'release.banner.scheduled-for-publishing-on'
    : 'release.banner.scheduled-for-publishing'

  return (
    <Text size={1} as="div" trim={true} tone={tone as TextProps['tone']}>
      <Translate
        t={tCore}
        i18nKey={i18nKey}
        values={{
          date: formatPublishDate(release),
        }}
      />
    </Text>
  )
}

/** Pauses a scheduled draft (a cardinality-one release) so it can be edited. */
function PauseToEditAction({release}: {release: ReleaseDocument}) {
  const {t: tCore} = useTranslation()
  // With Variants off the action keeps the release's tone; with Variants on it is the neutral primary
  const variantsEnabled = Boolean(useWorkspace().beta?.variants?.enabled)
  const {title} = useDocumentTitle()
  const {pauseToEdit, isPausing} = usePauseToEditScheduledDraft({release, documentTitle: title})

  return (
    <BannerAction
      text={tCore('release.action.pause-to-edit')}
      onClick={pauseToEdit}
      disabled={isPausing}
      mode="default"
      tone={variantsEnabled ? undefined : getReleaseTone(release)}
    />
  )
}
