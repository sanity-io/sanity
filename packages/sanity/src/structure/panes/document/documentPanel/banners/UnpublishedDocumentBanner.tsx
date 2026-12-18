import {type ReleaseDocument} from '@sanity/client'
import {UnpublishIcon} from '@sanity/icons/Unpublish'
import {Translate, useTranslation} from 'sanity/i18n'
import {Text, VStack} from 'ui5'

import {ReleaseTitle} from '../../../../../core/releases/components/ReleaseTitle'
import {VersionInlineBadge} from '../../../../../core/releases/components/VersionInlineBadge'
import {getReleaseTone} from '../../../../../core/releases/util/getReleaseTone'
import {structureLocaleNamespace} from '../../../../i18n'
import {Banner} from './Banner'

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

/** The selected `release` unpublishes the document. */
export function UnpublishedDocumentBanner({release}: {release: ReleaseDocument}) {
  const {t} = useTranslation(structureLocaleNamespace)
  const {t: tCore} = useTranslation()
  const releaseTitle = release.metadata?.title || tCore('release.placeholder-untitled-release')

  return (
    <Banner
      tone="critical"
      content={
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
                release,
              }}
            />
          </Text>
          <Text size={1} as="div" trim={true} tone="critical">
            <Translate t={t} i18nKey="banners.unpublished-release-banner.text-with-published" />
          </Text>
        </VStack>
      }
      icon={UnpublishIcon}
    />
  )
}
