import * as stylex from '@stylexjs/stylex'
import {type ComponentType, type ReactNode} from 'react'

import {Box, Flex, Icon, type IconProps, Text} from '../../../../kit'

/** @internal */
export interface MetaInfoProps {
  title: string
  action?: string
  icon?: ComponentType
  children?: ReactNode
  markRemoved?: boolean
}

const styles = stylex.create({
  metaText: {
    color: 'inherit',
  },
})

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
          size={1}
          weight="medium"
          as={markRemoved ? 'del' : 'h3'}
          truncate={1}
          trim={true}
          xstyle={styles.metaText}
        >
          {title}
        </Text>

        {action && <div>{action}</div>}

        <Text size={0} truncate={1} as="div" trim={true} xstyle={styles.metaText}>
          {children}
        </Text>
      </Flex>
    </Flex>
  )
}
