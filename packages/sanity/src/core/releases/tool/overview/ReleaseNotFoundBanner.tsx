import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {CloseIcon} from '@sanity/icons/Close'
import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import * as stylex from '@stylexjs/stylex'

import {Button} from '../../../../ui-components/button/Button'
import {StudioCard} from '../../../astryx'
import {TextWithTone} from '../../../components/textWithTone/TextWithTone'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {releasesLocaleNamespace} from '../../i18n'

const layout = stylex.create({
  boxLayout: {padding: 4, marginBottom: 20, flexBasis: 'auto', flexGrow: 0, flexShrink: 0},
  boxLayout2: {paddingBlock: 8, flexBasis: '0%', flexGrow: 1},
})

interface ReleaseNotFoundBannerProps {
  onDismiss: () => void
}

export function ReleaseNotFoundBanner({onDismiss}: ReleaseNotFoundBannerProps) {
  const {t} = useTranslation(releasesLocaleNamespace)

  return (
    <div {...stylex.props(layout.boxLayout)}>
      <StudioCard paddingX={2} paddingY={2} radius={3} tone="caution">
        <HStack align="center" gap={3} paddingInline={2}>
          <Icon
            icon={WarningOutlineIcon}
            size="sm"
            color="warning"
            style={{margin: '-0.3125rem'}}
          />
          <div {...stylex.props(layout.boxLayout2)}>
            <TextWithTone tone="caution" size={1} weight="medium">
              {t('banner.release-not-found')}
            </TextWithTone>
          </div>
          <Button
            icon={CloseIcon}
            mode="bleed"
            onClick={onDismiss}
            tooltipProps={{content: t('banner.release-not-found.dismiss')}}
          />
        </HStack>
      </StudioCard>
    </div>
  )
}
