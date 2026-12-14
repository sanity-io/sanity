import {ControlsIcon} from '@sanity/icons/Controls'
import * as stylex from '@stylexjs/stylex'

import {Flex, Icon, Inline, Text} from '../../../../../../kit'
import {useTranslation} from '../../../../../i18n/hooks/useTranslation'
import {Translate} from '../../../../../i18n/Translate'

const styles = stylex.create({
  controlsIcon: {
    display: 'inline',
    margin: '-0.4375rem',
    paddingBlock: 0,
    paddingInline: '0.25rem',
  },
})

function PaddedControlsIcon() {
  return <Icon muted icon={ControlsIcon} xstyle={styles.controlsIcon} />
}

export function Instructions() {
  const {t} = useTranslation()

  return (
    <Flex alignItems="center" flexDirection="column" gap={4} paddingX={4} paddingY={5}>
      <Inline gap={3}>
        <Text muted as="div" trim={true}>
          <Translate
            t={t}
            i18nKey="search.instructions"
            components={{ControlsIcon: PaddedControlsIcon}}
          />
        </Text>
      </Inline>
    </Flex>
  )
}
