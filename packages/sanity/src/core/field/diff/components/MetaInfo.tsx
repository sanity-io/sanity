import {Box, Flex, Icon, type IconProps, Text} from '@sanity/ui'
import {type ComponentType, type ReactNode} from 'react'

import {inheritColor} from './MetaInfo.css'

/** @internal */
export interface MetaInfoProps {
  title: string
  action?: string
  icon?: ComponentType
  children?: ReactNode
  markRemoved?: boolean
}

/** @internal */
export function MetaInfo(props: MetaInfoProps) {
  const {title, action, icon: IconComponent, children, markRemoved} = props

  return (
    <Flex padding={2} alignItems="center">
      {IconComponent && (
        <Box padding={2} as={markRemoved ? 'del' : 'div'}>
          <Icon className={inheritColor} icon={IconComponent as IconProps['icon']} size={4} />
        </Box>
      )}

      <Flex gap={2} paddingLeft={2} flexDirection="column">
        <Text
          className={inheritColor}
          size={1}
          weight="medium"
          as={markRemoved ? 'del' : 'h3'}
          truncate={1}
          trim={true}
        >
          {title}
        </Text>

        {action && <div>{action}</div>}

        <Text className={inheritColor} size={0} truncate={1} as="div" trim={true}>
          {children}
        </Text>
      </Flex>
    </Flex>
  )
}
