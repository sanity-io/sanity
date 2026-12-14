import {type ComponentType, type PropsWithChildren} from 'react'
import {Badge, Box, VStack} from '@sanity/ui'

import {badgeToneProps} from '../../../../ui/tones'

type Props = PropsWithChildren<{
  name: string
}>

export const LazyContainer: ComponentType<Props> = ({name, children}) => (
  <VStack gap={2}>
    <Box>
      <Badge {...badgeToneProps('primary')} text={name} />
    </Box>
    {children}
  </VStack>
)
