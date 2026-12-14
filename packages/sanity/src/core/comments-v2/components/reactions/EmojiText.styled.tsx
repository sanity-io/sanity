import * as stylex from '@stylexjs/stylex'
import {clsx} from 'clsx'
import {type ComponentPropsWithRef, type ElementType} from 'react'
import {Text, type TextProps} from 'ui5'

const styles = stylex.create({
  emojiText: {
    // Text sets `font` (which includes font-family) on itself
    fontFamily: `'Twemoji Mozilla', 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol', 'Noto Color Emoji', 'EmojiOne Color', 'Android Emoji', sans-serif`,
  },
})

type EmojiTextProps = TextProps<ElementType> &
  Omit<ComponentPropsWithRef<'div'>, keyof TextProps<ElementType>>

export function EmojiText(props: EmojiTextProps) {
  const {className, ...rest} = props

  return (
    <Text
      {...rest}
      className={clsx(stylex.props(styles.emojiText).className, className)}
      as="div"
      trim={true}
    />
  )
}
