import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {type ReleaseDocument} from '@sanity/client'
import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import * as stylex from '@stylexjs/stylex'
import {useMemo} from 'react'

import {StudioCard} from '../../../astryx'
import {TextWithTone} from '../../../components/textWithTone/TextWithTone'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {isCardinalityOneRelease} from '../../../util/releaseUtils'
import {releasesLocaleNamespace} from '../../i18n'

const layout = stylex.create({
  padding4MarginBottom20: {padding: 4, marginBottom: 20},
  flexBasis0FlexGrow1: {flexBasis: '0%', flexGrow: 1},
})

interface DraftsDisabledBannerProps {
  isDraftModelEnabled: boolean
  isScheduledDraftsEnabled: boolean
  allReleases: ReleaseDocument[]
}

/**
 * Banner that shows when viewing drafts but either drafts mode or scheduled drafts are disabled
 */
export const DraftsDisabledBanner = ({
  isDraftModelEnabled,
  isScheduledDraftsEnabled,
  allReleases,
}: DraftsDisabledBannerProps) => {
  const {t} = useTranslation(releasesLocaleNamespace)
  const hasSingleDocRelease = useMemo(
    () => allReleases.some(isCardinalityOneRelease),
    [allReleases],
  )
  const shouldShowBanner =
    (!isDraftModelEnabled || !isScheduledDraftsEnabled) && hasSingleDocRelease

  if (!shouldShowBanner) return null

  const getBannerMessage = () =>
    isScheduledDraftsEnabled
      ? t('banner.drafts-mode-disabled')
      : t('banner.scheduled-drafts-disabled')

  return (
    <div {...stylex.props(layout.padding4MarginBottom20)}>
      <StudioCard paddingX={2} paddingY={2} radius={3} tone="caution">
        <HStack align="center" gap={3} paddingInline={2}>
          <Icon
            icon={WarningOutlineIcon}
            size="sm"
            color="warning"
            style={{margin: '-0.3125rem'}}
          />
          <HStack align="center" gap={2} paddingBlock={2} xstyle={layout.flexBasis0FlexGrow1}>
            <TextWithTone tone="caution" size={1} weight="medium">
              {getBannerMessage()}
            </TextWithTone>
          </HStack>
        </HStack>
      </StudioCard>
    </div>
  )
}
