import * as stylex from '@stylexjs/stylex'
import {type ReactNode} from 'react'
import {Text} from 'ui5'

const styles = stylex.create({
  normalText: {
    wordBreak: 'break-word',
  },
})

interface NormalBlockProps {
  children: ReactNode
}

export function NormalBlock(props: NormalBlockProps): React.JSX.Element {
  const {children} = props

  return (
    <Text className={stylex.props(styles.normalText).className} size={1} as="div" trim={true}>
      {children}
    </Text>
  )
}
