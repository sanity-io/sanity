import {Text, Box} from '@sanity/ui'
import {type ReactNode} from 'react'

import {normalText} from './DescriptionInputBlock.css'

interface NormalBlockProps {
  children: ReactNode
}

export function DescriptionInputBlock(props: NormalBlockProps) {
  const {children} = props

  return (
    <Box paddingTop={2} paddingBottom={3}>
      <Text className={normalText} size={1} as="div" trim={true}>
        {children}
      </Text>
    </Box>
  )
}
