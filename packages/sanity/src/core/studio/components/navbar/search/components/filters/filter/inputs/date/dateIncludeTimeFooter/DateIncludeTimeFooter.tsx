import {HStack} from '@astryxdesign/core/HStack'
import {Switch} from '@astryxdesign/core/Switch'
import {Text} from '@astryxdesign/core/Text'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

import {mutedStyles} from '../../../../../../../../../../form/inputs/arrays/common/typography'
import {useTranslation} from '../../../../../../../../../../i18n/hooks/useTranslation'

const styles = stylex.create({
  root: {
    marginBlockStart: primitives['--sanity-space-1'],
  },
  label: {
    cursor: 'default',
  },
})

interface DateIncludeTimeFooterProps {
  onChange: () => void
  value: boolean
}

export function DateIncludeTimeFooter({onChange, value}: DateIncludeTimeFooterProps) {
  const {t} = useTranslation()

  return (
    <HStack align="center" gap={2} justify="end" xstyle={styles.root}>
      <Text
        as="div"
        hasCapsize
        onClick={onChange}
        type="label"
        xstyle={[mutedStyles.text, styles.label]}
      >
        {t('calendar.action.include-time-label')}
      </Text>
      <Switch
        isLabelHidden
        label={t('calendar.action.include-time-label')}
        onChange={onChange}
        value={value}
      />
    </HStack>
  )
}
