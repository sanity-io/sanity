import {CalendarIcon} from '@sanity/icons/Calendar'
import {Text, Flex} from '@sanity/ui'

interface Props {
  body?: string
  title: string
}

const ToastDescription = (props: Props) => {
  const {body, title} = props
  return (
    <Flex paddingY={1} gap={3} flexDirection="column">
      <Flex gap={2} flexWrap="wrap" alignItems="center">
        <CalendarIcon />
        {title && (
          <Text size={2} weight="semibold" as="div" trim={true}>
            {title}
          </Text>
        )}
      </Flex>
      {body && (
        <Text size={1} as="div" trim={true}>
          {body}
        </Text>
      )}
    </Flex>
  )
}

export default ToastDescription
