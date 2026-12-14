import {CodeBlock} from '@astryxdesign/core/CodeBlock'
import {VStack} from '@astryxdesign/core/VStack'
import {usePaneRouter} from 'sanity/structure'

export function CustomPane(props: any) {
  return (
    <VStack height="100%" padding={2} gap={1}>
      <CodeBlock code={JSON.stringify(props, null, 2)} language="json" />
      <Item id="foo" />
      <Item id="bar" />
      <Item id="baz" />
      <Item id="qux" />
    </VStack>
  )
}

function Item({id}: {id: string}) {
  const {ChildLink} = usePaneRouter()

  return (
    <ChildLink childId={id}>
      Open <code>{id}</code>
    </ChildLink>
  )
}
