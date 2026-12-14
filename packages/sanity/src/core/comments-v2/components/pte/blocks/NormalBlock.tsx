import * as stylex from '@stylexjs/stylex'
import {type ReactNode} from 'react'

import {Text, type TextProps} from '../../../../../kit'

const styles = stylex.create({
  normalText: {
    wordBreak: 'break-word',
  },
})

interface NormalBlockProps {
  children: ReactNode
  xstyle?: TextProps['xstyle']
}

export function NormalBlock(props: NormalBlockProps): React.JSX.Element {
  const {children, xstyle} = props

  return (
    <Text size={1} as="div" trim={true} xstyle={[styles.normalText, xstyle]}>
      {children}
    </Text>
  )
}
