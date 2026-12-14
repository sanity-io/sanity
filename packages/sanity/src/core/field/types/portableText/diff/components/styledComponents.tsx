import * as stylex from '@stylexjs/stylex'

import {Box, type BoxProps} from '../../../../../../kit'

const styles = stylex.create({
  inlineBox: {
    display: 'inline',
    alignItems: 'center',
    cursor: {
      'default': null,
      ':is([data-changed])': 'pointer',
    },
  },
  previewContainer: {
    display: 'inline-flex',
    alignItems: 'center',
    // The text and icons of the inline box inside
    opacity: {
      'default': null,
      ':is(*) [data-ui="Text"]': 0.5,
      ':is(*) [data-ui="Icon"]': 0.5,
    },
  },
  popoverContainer: {
    minWidth: 160,
    maxHeight: '40vh',
    overflowY: 'auto',
  },
})

export function InlineBox(props: BoxProps) {
  const {xstyle, ...rest} = props

  return <Box {...rest} xstyle={[styles.inlineBox, xstyle]} />
}

export function PreviewContainer(props: BoxProps) {
  const {xstyle, ...rest} = props

  return <Box {...rest} xstyle={[styles.previewContainer, xstyle]} />
}

export function PopoverContainer(props: BoxProps) {
  const {xstyle, ...rest} = props

  return <Box {...rest} xstyle={[styles.popoverContainer, xstyle]} />
}
