import {type ComponentType, type ReactNode} from 'react'

import {Box, Flex, Icon, type IconProps, Text} from '../../../../ui-kit'
import {metaText} from './MetaInfo.css'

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
          <Icon icon={IconComponent as IconProps['icon']} size={4} style={{color: 'inherit'}} />
        </Box>
      )}

      <Flex gap={2} paddingLeft={2} flexDirection="column">
        <Text
          className={metaText}
          size={1}
          weight="medium"
          as={markRemoved ? 'del' : 'h3'}
          truncate={1}
          trim={true}
        >
          {title}
        </Text>

        {action && <div>{action}</div>}

        <Text className={metaText} size={0} truncate={1} as="div" trim={true}>
          {children}
        </Text>
      </Flex>
    </Flex>
  )
}
