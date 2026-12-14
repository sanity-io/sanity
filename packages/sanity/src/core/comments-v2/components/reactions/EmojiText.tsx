import * as stylex from '@stylexjs/stylex'

import {Text, type TextProps} from '../../../../kit'

const styles = stylex.create({
  emoji: {
    fontFamily:
      "'Twemoji Mozilla', 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol', 'Noto Color Emoji', 'EmojiOne Color', 'Android Emoji', sans-serif",
  },
})

export function EmojiText(props: TextProps) {
  const {xstyle, ...rest} = props

  return <Text {...rest} xstyle={[styles.emoji, xstyle]} />
}
