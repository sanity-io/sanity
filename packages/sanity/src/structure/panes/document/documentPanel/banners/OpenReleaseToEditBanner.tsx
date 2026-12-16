import {type ReleaseDocument} from '@sanity/client'
import {useCallback} from 'react'
import {useWorkspace} from 'sanity'
import {Translate, useTranslation} from 'sanity/i18n'
import {Text, Flex, type TextProps} from 'ui5'

import {useSetPerspective} from '../../../../../core/perspective/useSetPerspective'
import {ReleaseTitle} from '../../../../../core/releases/components/ReleaseTitle'
import {VersionInlineBadge} from '../../../../../core/releases/components/VersionInlineBadge'
import {getReleaseTone} from '../../../../../core/releases/util/getReleaseTone'
import {structureLocaleNamespace} from '../../../../i18n'
import {Banner} from './Banner'

function VersionBadge({
  displayTitle,
}: {
  children?: React.ReactNode
  displayTitle?: React.ReactNode
}) {
  return <VersionInlineBadge>{displayTitle}</VersionInlineBadge>
}

/**
 * The document only exists in releases (`releases`, never empty), viewed from the drafts or
 * published perspective. Open in release switches to the release of the displayed version.
 */
export function OpenReleaseToEditBanner({
  releaseId,
  releases,
  currentRelease,
}: {
  releaseId: string
  releases: ReleaseDocument[]
  currentRelease: ReleaseDocument | undefined
}) {
  const setPerspective = useSetPerspective()
  const {t: tCore} = useTranslation()
  const tone = currentRelease && getReleaseTone(currentRelease)
  // With Variants off the action keeps the release's tone; with Variants on it is the neutral primary
  const variantsEnabled = Boolean(useWorkspace().beta?.variants?.enabled)
  const {t} = useTranslation(structureLocaleNamespace)

  const handleGoToEdit = useCallback(async () => {
    setPerspective(releaseId)
  }, [releaseId, setPerspective])

  const firstRelease = releases[0]
  const fallback = tCore('release.placeholder-untitled-release')

  return (
    <Banner
      tone={tone}
      data-testid="open-release-to-edit-banner"
      content={
        <Text size={1} as="div" trim={true} tone={tone as TextProps['tone']}>
          <Flex flexDirection={'row'} gap={1} flexWrap="wrap">
            <ReleaseTitle title={firstRelease.metadata.title} fallback={fallback}>
              {({displayTitle}) =>
                releases.length > 1 ? (
                  <Translate
                    t={t}
                    i18nKey="banners.release.navigate-to-edit-description-multiple"
                    components={{VersionBadge}}
                    componentProps={{displayTitle}}
                    values={{count: releases.length - 1}}
                  />
                ) : (
                  <Translate
                    t={t}
                    i18nKey="banners.release.navigate-to-edit-description-single"
                    components={{VersionBadge}}
                    componentProps={{displayTitle}}
                  />
                )
              }
            </ReleaseTitle>
          </Flex>
        </Text>
      }
      action={{
        text: t('banners.release.action.open-to-edit'),
        tone: variantsEnabled ? undefined : tone,
        onClick: handleGoToEdit,
        mode: 'default',
      }}
    />
  )
}
