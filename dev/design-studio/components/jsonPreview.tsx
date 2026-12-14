import {CodeBlock} from '@astryxdesign/core/CodeBlock'
import {VStack} from '@astryxdesign/core/VStack'

export function JSONPreviewDocumentView(props: any) {
  return (
    <VStack padding={5} minHeight="100%">
      <CodeBlock code={JSON.stringify(props.document.displayed, null, 2)} language="json" />
    </VStack>
  )
}
