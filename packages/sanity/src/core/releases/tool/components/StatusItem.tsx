import {Text, Box, Flex} from '@sanity/ui'
import {type ReactNode} from 'react'

export function StatusItem(props: {avatar?: ReactNode; text: ReactNode; testId?: string}) {
  const {avatar, text, testId} = props

  return (
    <Box tone="default" data-testid={testId}>
      <Flex>
        {avatar && (
          <Box padding={1}>
            <div style={{margin: -1}}>{avatar}</div>
          </Box>
        )}
        <Box padding={2} paddingLeft={avatar ? 1 : undefined}>
          <Text muted size={1} as="div" trim={true}>
            {text}
          </Text>
        </Box>
      </Flex>
    </Box>
  )
}
