import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {ControlsIcon} from '@sanity/icons/Controls'
import * as stylex from '@stylexjs/stylex'

import {iconSizeStyles, mutedStyles} from '../../../../../form/inputs/arrays/common/typography'
import {useTranslation} from '../../../../../i18n/hooks/useTranslation'
import {Translate} from '../../../../../i18n/Translate'

const styles = stylex.create({
  icon: {
    display: 'inline-block',
    marginInline: '0.25rem',
    verticalAlign: 'middle',
  },
})

function PaddedControlsIcon() {
  return <Icon icon={ControlsIcon} xstyle={[iconSizeStyles.size2, mutedStyles.text, styles.icon]} />
}

export function Instructions() {
  const {t} = useTranslation()

  return (
    <VStack align="center" gap={5} paddingBlock={8} paddingInline={5}>
      <HStack gap={3} wrap="wrap">
        <Text as="div" hasCapsize type="body" xstyle={mutedStyles.text}>
          <Translate
            t={t}
            i18nKey="search.instructions"
            components={{ControlsIcon: PaddedControlsIcon}}
          />
        </Text>
      </HStack>
    </VStack>
  )
}
