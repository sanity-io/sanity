import {Badge} from '@astryxdesign/core/Badge'
import {HStack} from '@astryxdesign/core/HStack'
import {VStack} from '@astryxdesign/core/VStack'
import {type ComponentType, type PropsWithChildren} from 'react'

type Props = PropsWithChildren<{
  name: string
}>

export const LazyContainer: ComponentType<Props> = ({name, children}) => (
  <VStack gap={2}>
    <HStack>
      <Badge variant="info" label={name} />
    </HStack>
    {children}
  </VStack>
)
