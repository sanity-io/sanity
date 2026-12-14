import {TextInput, type TextInputProps} from '@astryxdesign/core/TextInput'
import {semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

const styles = stylex.create({
  container: {
    width: '100%',
  },
  // The search field sits flush in its header, so the control carries neither a border nor a ring
  flush: {
    borderColor: 'transparent',
    boxShadow: 'none',
    outlineStyle: 'none',
  },
  background: {
    backgroundColor: semantic['--sanity-color-input-default-enabled-muted-bg'],
  },
})

/** @internal */
export interface CustomTextInputProps extends Omit<TextInputProps, 'controlXstyle'> {
  /** Paints the field with a background of its own, as the fullscreen search does. */
  hasBackground?: boolean
  /** Takes away the border and the focus ring. */
  isFlush?: boolean
}

/**
 * The text field of the search: a borderless field that fills the width of its row.
 *
 * @internal
 */
export function CustomTextInput(props: CustomTextInputProps) {
  const {hasBackground, isFlush = true, ...rest} = props

  return (
    <TextInput
      {...rest}
      containerXstyle={styles.container}
      controlXstyle={[isFlush && styles.flush, hasBackground && styles.background]}
    />
  )
}
