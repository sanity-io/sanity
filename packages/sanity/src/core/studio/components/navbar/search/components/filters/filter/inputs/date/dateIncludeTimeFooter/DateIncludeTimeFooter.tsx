import * as stylex from '@stylexjs/stylex'

import {Flex, Switch, Text, VStack} from '../../../../../../../../../../../kit'
import {useTranslation} from '../../../../../../../../../../i18n/hooks/useTranslation'

const styles = stylex.create({
  timeLabelText: {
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
    <Flex alignItems="center" gap={2} justifyContent="flex-end" marginTop={1}>
      <VStack>
        <Text
          muted
          onClick={onChange}
          size={1}
          weight="medium"
          as="div"
          trim={true}
          xstyle={styles.timeLabelText}
        >
          {t('calendar.action.include-time-label')}
        </Text>
      </VStack>
      <Switch
        aria-label={t('calendar.action.include-time-label')}
        checked={value}
        onChange={onChange}
      />
    </Flex>
  )
}
