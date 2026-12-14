import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {LockIcon} from '@sanity/icons/Lock'
import * as stylex from '@stylexjs/stylex'

import {Tooltip} from '../../../../../ui-components/tooltip/Tooltip'
import {StudioCard} from '../../../../astryx'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {iconSizeStyles, mutedStyles} from '../../arrays/common/typography'

const styles = stylex.create({
  padded: {
    padding: primitives['--sanity-space-2'],
  },
  icon: {
    margin: '-0.375rem',
  },
})

export function AccessPolicyBadge(props: {hideBackground?: boolean}) {
  const {t} = useTranslation()
  const {hideBackground = false} = props

  const content = (
    <HStack align="center" gap={2} justify="center">
      <Icon
        color="inherit"
        icon={LockIcon}
        size="md"
        xstyle={[iconSizeStyles.size1, mutedStyles.text, styles.icon]}
      />
      <Text as="div" color="inherit" hasCapsize type="label" xstyle={mutedStyles.text}>
        {t('inputs.files.common.access-policy.private.label')}
      </Text>
    </HStack>
  )

  return (
    <Tooltip content={t('inputs.files.common.access-policy.private.tooltip')}>
      {hideBackground ? (
        <div {...stylex.props(styles.padded)}>{content}</div>
      ) : (
        <StudioCard tone="neutral" radius={2} padding={2} muted>
          {content}
        </StudioCard>
      )}
    </Tooltip>
  )
}
