import {CodeBlock} from '@astryxdesign/core/CodeBlock'
import {VStack} from '@astryxdesign/core/VStack'

export function JSONPreviewDocumentView(props: any) {
  return (
    <VStack isScrollable minHeight="100%" padding={5}>
      <CodeBlock
        code={JSON.stringify(props.document.displayed, null, 2)}
        language="json"
        size="sm"
      />
    </VStack>
  )
}
