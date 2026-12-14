import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import * as stylex from '@stylexjs/stylex'
import {type DocumentInspectorProps} from 'sanity'
import {DocumentInspectorHeader} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure'

const styles = stylex.create({
  root: {overflow: 'hidden'},
  body: {flex: 1},
})

export function CustomInspector(props: DocumentInspectorProps) {
  const {onClose} = props

  return (
    <VStack height="100%" xstyle={styles.root}>
      <DocumentInspectorHeader
        closeButtonLabel="Close custom inspector"
        flex="none"
        onClose={onClose}
        title="Custom inspector"
      />

      <VStack isScrollable padding={5} xstyle={styles.body}>
        <Text type="supporting" as="div">
          (Inspector contents)
        </Text>
      </VStack>
    </VStack>
  )
}
