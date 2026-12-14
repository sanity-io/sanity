import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {ResetIcon} from '@sanity/icons/Reset'
import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import * as stylex from '@stylexjs/stylex'

import {StudioCard} from '../../../core/astryx'
import {iconSizeStyles, mutedStyles} from '../../../core/form/inputs/arrays/common/typography'
import {useTranslation} from '../../../core/i18n/hooks/useTranslation'
import {Button} from '../../../ui-components/button/Button'
import {mediaLibraryLocaleNamespace} from '../i18n'

const styles = stylex.create({
  row: {
    marginBottom: primitives['--sanity-space-4'],
  },
  icon: {
    margin: '-0.375rem',
  },
})

type Props = {
  onClearValue?: () => void
}

export function InvalidVideoWarning({onClearValue}: Props) {
  const {t} = useTranslation(mediaLibraryLocaleNamespace)
  return (
    <StudioCard data-testid="invalid-video-warning" tone="caution" padding={4} border radius={2}>
      <HStack gap={5} xstyle={styles.row}>
        <div>
          <Icon
            color="inherit"
            icon={WarningOutlineIcon}
            size="md"
            xstyle={[iconSizeStyles.size1, mutedStyles.text, styles.icon]}
          />
        </div>
        <VStack gap={3}>
          <Text as="div" color="inherit" hasCapsize type="label">
            {t('invalid-video-warning.title')}
          </Text>
          <Text as="div" color="inherit" hasCapsize type="supporting">
            {t('invalid-video-warning.description')}
          </Text>
        </VStack>
      </HStack>
      <Button
        icon={ResetIcon}
        mode="ghost"
        onClick={onClearValue}
        text={t('invalid-video-warning.reset-button.text')}
        width="fill"
      />
    </StudioCard>
  )
}
