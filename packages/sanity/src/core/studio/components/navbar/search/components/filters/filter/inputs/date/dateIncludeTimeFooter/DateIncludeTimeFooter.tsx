import {Switch} from '@sanity/ui'
import * as stylex from '@stylexjs/stylex'
import {Text, Flex, VStack} from 'ui5'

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
          className={stylex.props(styles.timeLabelText).className}
          muted
          onClick={onChange}
          size={1}
          weight="medium"
          as="div"
          trim={true}
        >
          {t('calendar.action.include-time-label')}
        </Text>
      </VStack>
      <Switch checked={value} label={t('calendar.action.include-time-label')} onChange={onChange} />
    </Flex>
  )
}
