import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {CalendarIcon} from '@sanity/icons/Calendar'

interface Props {
  body?: string
  title: string
}

const ToastDescription = (props: Props) => {
  const {body, title} = props
  return (
    <VStack gap={3} paddingBlock={1}>
      <HStack gap={2} wrap="wrap" align="center">
        <CalendarIcon />
        {title && (
          <Text type="body" weight="semibold" as="div" hasCapsize>
            {title}
          </Text>
        )}
      </HStack>
      {body && (
        <Text type="supporting" as="div" hasCapsize>
          {body}
        </Text>
      )}
    </VStack>
  )
}

export default ToastDescription
