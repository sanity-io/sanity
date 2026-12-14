import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {ResetIcon} from '@sanity/icons/Reset'
import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import * as stylex from '@stylexjs/stylex'

import {Button} from '../../../../../ui-components/button/Button'
import {StudioCard} from '../../../../astryx'
import {iconSizeStyles, mutedStyles} from '../../../../form/inputs/arrays/common/typography'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'

const styles = stylex.create({
  row: {
    marginBottom: primitives['--sanity-space-4'],
  },
  icon: {
    margin: '-0.3125rem',
    marginLeft: '-0.375rem',
  },
})

type Props = {
  onClearValue?: () => void
}

export function InvalidImageWarning({onClearValue}: Props) {
  const {t} = useTranslation()
  return (
    <StudioCard data-testid="invalid-image-warning" tone="caution" padding={4} border radius={2}>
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
            {t('inputs.image.invalid-image-warning.title')}
          </Text>
          <Text as="div" color="inherit" hasCapsize type="supporting">
            {t('inputs.image.invalid-image-warning.description')}
          </Text>
        </VStack>
      </HStack>
      <Button
        icon={ResetIcon}
        mode="ghost"
        onClick={onClearValue}
        text={t('inputs.image.invalid-image-warning.reset-button.text')}
        width="fill"
      />
    </StudioCard>
  )
}
