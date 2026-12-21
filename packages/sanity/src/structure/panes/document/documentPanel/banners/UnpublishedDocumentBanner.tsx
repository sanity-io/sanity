import {type ReleaseDocument} from '@sanity/client'
import {UnpublishIcon} from '@sanity/icons/Unpublish'
import {usePerspective} from 'sanity'
import {Translate, useTranslation} from 'sanity/i18n'
import {Text, VStack} from 'ui5'

import {ReleaseTitle} from '../../../../../core/releases/components/ReleaseTitle'
import {VersionInlineBadge} from '../../../../../core/releases/components/VersionInlineBadge'
import {isReleaseDocument} from '../../../../../core/releases/store/types'
import {getReleaseTone} from '../../../../../core/releases/util/getReleaseTone'
import {isGoingToUnpublish} from '../../../../../core/releases/util/isGoingToUnpublish'
import {type DocumentBannerDescription} from '../../../../../document-editor/banners/types'
import {structureLocaleNamespace} from '../../../../i18n'
import {useDocumentPane} from '../../useDocumentPane'
import {useFormBannersAllowed} from './bannerConditions'

function VersionBadge({
  children,
  fallbackTitle,
  release,
}: {
  children?: React.ReactNode
  fallbackTitle?: string
  release?: ReleaseDocument
}) {
  if (!release) return null
  return (
    <ReleaseTitle title={release.metadata?.title} fallback={fallbackTitle ?? ''}>
      {() => <VersionInlineBadge $tone={getReleaseTone(release)}>{children}</VersionInlineBadge>}
    </ReleaseTitle>
  )
}

/** The selected release unpublishes the document. */
export function useUnpublishedDocumentBanner(): DocumentBannerDescription | null {
  const {t} = useTranslation(structureLocaleNamespace)
  const {t: tCore} = useTranslation()
  const {value, editState} = useDocumentPane()
  const {selectedPerspective} = usePerspective()
  const allowed = useFormBannersAllowed()

  if (
    !allowed ||
    !isReleaseDocument(selectedPerspective) ||
    !(isGoingToUnpublish(value) || (editState?.version && isGoingToUnpublish(editState.version)))
  ) {
    return null
  }

  const releaseTitle =
    selectedPerspective.metadata?.title || tCore('release.placeholder-untitled-release')

  return {
    tone: 'critical',
    icon: UnpublishIcon,
    content: (
      <VStack gap={2}>
        <Text size={1} as="div" trim={true} tone="critical">
          <Translate
            t={t}
            i18nKey="banners.unpublished-release-banner.text"
            values={{
              title: releaseTitle,
            }}
            components={{VersionBadge}}
            componentProps={{
              fallbackTitle: tCore('release.placeholder-untitled-release'),
              release: selectedPerspective,
            }}
          />
        </Text>
        <Text size={1} as="div" trim={true} tone="critical">
          <Translate t={t} i18nKey="banners.unpublished-release-banner.text-with-published" />
        </Text>
      </VStack>
    ),
  }
}
