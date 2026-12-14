import * as stylex from '@stylexjs/stylex'
import {type ComponentProps} from 'react'

import {Flex} from '../../../../kit'
import {sx} from '../../../../kit/sx'

const styles = stylex.create({
  // this is a hack to avoid layout jumps while previews are loading or the message is not tall
  // enough to fill the card, there's probably better ways of solving this
  previewFlex: {
    minHeight: 36,
  },
})

export function StyledPreviewFlex(props: ComponentProps<typeof Flex>) {
  const {className, style, ...rest} = props

  return <Flex {...rest} {...sx(styles.previewFlex, className, style)} />
}
