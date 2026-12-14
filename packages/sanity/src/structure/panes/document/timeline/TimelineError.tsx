import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {VStack} from '@astryxdesign/core/VStack'
import {ErrorOutlineIcon} from '@sanity/icons/ErrorOutline'
import * as stylex from '@stylexjs/stylex'
import {useTranslation} from 'sanity/i18n'

import {TextWithTone} from '../../../../core/components/textWithTone/TextWithTone'
import {textStyles} from '../textStyles'

const layoutStyles = stylex.create({
  layout1: {
    flexShrink: 0,
  },
})

const ICON_STYLE = {margin: '-0.4375rem'}

export function TimelineError({versionError}: {versionError?: boolean}) {
  const {t} = useTranslation('studio')

  return (
    <HStack align="start" gap={3} padding={5}>
      <VStack xstyle={layoutStyles.layout1}>
        <Icon icon={ErrorOutlineIcon} size="lg" style={ICON_STYLE} xstyle={textStyles.icon} />
      </VStack>
      <VStack gap={5}>
        <TextWithTone size={1} tone="critical" weight="medium">
          {versionError
            ? t('timeline.error.load-document-changes-version-title')
            : t('timeline.error.load-document-changes-title')}
        </TextWithTone>
        <TextWithTone size={1} tone="critical">
          {versionError
            ? t('timeline.error.load-document-changes-version-description')
            : t('timeline.error.load-document-changes-description')}
        </TextWithTone>
      </VStack>
    </HStack>
  )
}
