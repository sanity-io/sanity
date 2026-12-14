import * as stylex from '@stylexjs/stylex'
import {type RefAttributes} from 'react'

import {Box, TextInput, type TextInputProps} from '../../../../../../../kit'

const styles = stylex.create({
  box: {
    width: '100%',
  },
  // The field around the input and the clear button are the kit's own elements: they are reached
  // through the text input's `xstyle`, with selectors on the properties of its root.
  field: {
    backgroundColor: {
      'default': null,
      ':is(*) > div': 'transparent',
      ':is(*) > div:hover': 'transparent',
    },
  },
  fieldBackground: {
    backgroundColor: {
      'default': null,
      ':is(*) > div': 'var(--card-bg2-color)',
      ':is(*) > div:hover': 'var(--card-bg2-color)',
    },
  },
  clearButton: {
    backgroundColor: {
      'default': null,
      ':is(*) [data-qa="clear-button"]': 'transparent',
      ':is(*) [data-qa="clear-button"]:hover': 'transparent',
    },
    boxShadow: {
      'default': null,
      ':is(*) [data-qa="clear-button"]': 'none',
    },
    display: {
      'default': null,
      ':is(*) [data-qa="clear-button"]': 'flex',
    },
    opacity: {
      'default': null,
      ':is(*) [data-qa="clear-button"]:hover': 0.5,
    },
    transform: {
      'default': null,
      ':is(*) [data-qa="clear-button"]': 'scale(1)',
    },
  },
  clearButtonSmall: {
    transform: {
      'default': null,
      ':is(*) [data-qa="clear-button"]': 'scale(0.8)',
    },
  },
})

interface CustomTextInputProps extends TextInputProps {
  /** Fills the field with the card's muted background, as the fullscreen search does. */
  background?: boolean
  smallClearButton?: boolean
}

export function CustomTextInput(props: CustomTextInputProps & RefAttributes<HTMLInputElement>) {
  const {ref, background, smallClearButton, xstyle, ...rest} = props

  return (
    <Box xstyle={styles.box}>
      <TextInput
        {...rest}
        ref={ref}
        xstyle={[
          styles.field,
          background && styles.fieldBackground,
          styles.clearButton,
          smallClearButton && styles.clearButtonSmall,
          xstyle,
        ]}
      />
    </Box>
  )
}
