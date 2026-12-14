import {type ReactNode} from 'react'
import {usePaneRouter} from 'sanity/structure'
import {Box, Button, Code, Flex} from '@sanity/ui'

export function CustomPane(props: any) {
  return (
    <Box height="100%" className="sanity-tone-transparent">
      <Flex padding={2} gap={1} flexDirection="column">
        <Code language="json" trim>
          {JSON.stringify(props, null, 2)}
        </Code>
        <Item id="foo" />
        <Item id="bar" />
        <Item id="baz" />
        <Item id="qux" />
      </Flex>
    </Box>
  )
}

function Item({id}: {id: string}) {
  const {ChildLink} = usePaneRouter()

  return (
    <Button
      as={ChildLink as (props: {childId: string; children?: ReactNode}) => ReactNode}
      childId={id}
    >
      Open <code>{id}</code>
    </Button>
  )
}
