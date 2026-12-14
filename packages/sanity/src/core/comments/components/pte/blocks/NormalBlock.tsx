import {Text} from '@astryxdesign/core/Text'
import * as stylex from '@stylexjs/stylex'
import {type ReactNode} from 'react'

const styles = stylex.create({
  root: {
    display: {
      'default': null,
      ':empty': 'none',
    },
    marginTop: {
      'default': 0,
      ':not(:first-child)': '1em',
    },
  },
})

interface NormalBlockProps {
  children: ReactNode
}

export function NormalBlock(props: NormalBlockProps): React.JSX.Element {
  const {children} = props

  return (
    <Text
      as="div"
      color="inherit"
      display="block"
      hasCapsize
      type="supporting"
      wordBreak="break-word"
      xstyle={styles.root}
    >
      {children}
    </Text>
  )
}
