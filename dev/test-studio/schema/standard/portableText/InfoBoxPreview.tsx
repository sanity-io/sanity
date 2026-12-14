import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {InfoOutlineIcon} from '@sanity/icons/InfoOutline'
import * as stylex from '@stylexjs/stylex'

const styles = stylex.create({
  body: {flexBasis: '0%', flexGrow: 1},
})

interface InfoBoxPreviewProps {
  value?: {_type: 'infobox'; body: unknown[]; title: string}
}

export function InfoBoxPreview(props: InfoBoxPreviewProps) {
  const {value} = props
  const {body, title} = value || {}

  if (!body) {
    return (
      <HStack align="center" height="100%">
        <VStack padding={3} xstyle={styles.body}>
          <Text type="supporting" color="secondary" maxLines={1} as="div">
            The info box content is empty 😿
          </Text>
        </VStack>
      </HStack>
    )
  }

  return (
    <HStack align="start" height="100%">
      <VStack paddingInlineStart={3} paddingBlock={3}>
        <Icon icon={InfoOutlineIcon} size="sm" />
      </VStack>
      <VStack padding={3} xstyle={styles.body}>
        <Text type="supporting" maxLines={1} weight="semibold" as="div">
          {title || <>Untitled</>}
        </Text>
      </VStack>
    </HStack>
  )
}
