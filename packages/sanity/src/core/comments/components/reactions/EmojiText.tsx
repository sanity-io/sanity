import {Text} from '@astryxdesign/core/Text'
import * as stylex from '@stylexjs/stylex'
import {type ComponentProps} from 'react'

const styles = stylex.create({
  root: {
    fontFamily:
      "'Twemoji Mozilla', 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol', 'Noto Color Emoji', 'EmojiOne Color', 'Android Emoji', sans-serif",
  },
})

/** Text in the emoji font stack. */
export function EmojiText(props: Omit<ComponentProps<typeof Text>, 'color' | 'as'>) {
  const {xstyle, ...rest} = props
  return <Text as="div" color="inherit" hasCapsize {...rest} xstyle={[styles.root, xstyle]} />
}
