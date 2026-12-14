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
import {STALE_UPLOAD_MS} from '../constants'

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
  onClearStale?: () => void
}

export function UploadWarning({onClearStale}: Props) {
  const {t} = useTranslation()
  return (
    <StudioCard tone="caution" padding={4} border radius={2}>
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
            {t('inputs.files.common.stale-upload-warning.title')}
          </Text>
          <Text as="div" color="inherit" hasCapsize type="supporting">
            {t('inputs.files.common.stale-upload-warning.description', {
              staleThresholdMinutes: Math.ceil(STALE_UPLOAD_MS / 1000 / 60),
            })}
          </Text>
        </VStack>
      </HStack>
      <Button
        icon={ResetIcon}
        mode="ghost"
        onClick={onClearStale}
        text={t('inputs.files.common.stale-upload-warning.clear')}
        width="fill"
      />
    </StudioCard>
  )
}
