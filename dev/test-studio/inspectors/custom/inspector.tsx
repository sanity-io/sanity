import {type DocumentInspectorProps} from 'sanity'
import {DocumentInspectorHeader} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure'
import {Text, Flex, Box} from '@sanity/ui'

export function CustomInspector(props: DocumentInspectorProps) {
  const {onClose} = props

  return (
    <Flex flexDirection="column" height="100%" overflow="hidden">
      <DocumentInspectorHeader
        closeButtonLabel="Close custom inspector"
        flex="none"
        onClose={onClose}
        title="Custom inspector"
      />

      <Box tone="default" flexGrow={1} overflow="auto">
        <Box padding={4}>
          <Text size={1} as="div" trim={true}>
            (Inspector contents)
          </Text>
        </Box>
      </Box>
    </Flex>
  )
}
