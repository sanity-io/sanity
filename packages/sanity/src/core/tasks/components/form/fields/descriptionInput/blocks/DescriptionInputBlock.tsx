import * as stylex from '@stylexjs/stylex'
import {type ReactNode} from 'react'
import {Text, Box} from 'ui5'

const styles = stylex.create({
  normalText: {
    wordBreak: 'break-word',
  },
})

interface NormalBlockProps {
  children: ReactNode
}

export function DescriptionInputBlock(props: NormalBlockProps) {
  const {children} = props

  return (
    <Box paddingTop={2} paddingBottom={3}>
      <Text className={stylex.props(styles.normalText).className} size={1} as="div" trim={true}>
        {children}
      </Text>
    </Box>
  )
}
