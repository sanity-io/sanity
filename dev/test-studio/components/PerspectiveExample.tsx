import {Heading} from '@astryxdesign/core/Heading'
import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {useObservable} from 'react-rx'
import {type Observable} from 'rxjs'

interface Document {
  string?: string
  number?: number
}

export const PerspectiveExample = (props: {options: {doc$: Observable<Document>}}) => {
  const {options} = props
  const doc$ = options.doc$
  const doc = useObservable(doc$, null)

  return (
    <VStack padding={5} maxWidth="var(--sanity-container-3)">
      <Heading level={2}>PerspectiveExample</Heading>
      <VStack paddingBlockStart={2}>
        <Text as="div">
          This will show what the document with the _id === validation has for a "title" (string)
          and "number" (number) based on the perspective stack from the structure file.
        </Text>
      </VStack>
      <HStack paddingBlockStart={5}>
        <VStack width="50%">
          <Heading level={3}>Title and Number</Heading>
          <pre>title: {JSON.stringify(doc?.string, null, 2)}</pre>

          <pre>number: {JSON.stringify(doc?.number, null, 2)}</pre>
        </VStack>
        <VStack width="50%">
          <Heading level={3}>Full JSON</Heading>
          <pre>{JSON.stringify(doc, null, 2)}</pre>
        </VStack>
      </HStack>
    </VStack>
  )
}
