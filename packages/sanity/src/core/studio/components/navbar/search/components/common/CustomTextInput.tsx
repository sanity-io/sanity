import * as stylex from '@stylexjs/stylex'
import {type ElementType, isValidElement, type RefAttributes} from 'react'
import {isValidElementType} from 'react-is'

import {Box, TextInput, type TextInputProps, useMediaIndex} from '../../../../../../../kit'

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
  // v4 draws no border at all when `border` is off, and trims its padding by the border width
  borderless: {
    borderWidth: {
      'default': null,
      ':is(*) > div': 0,
    },
  },
  fieldBackground: {
    backgroundColor: {
      'default': null,
      ':is(*) > div': 'var(--card-bg2-color)',
      ':is(*) > div:hover': 'var(--card-bg2-color)',
    },
  },
  // A field icon is the icon of the text size, trimmed as v4 trims the icon of a text input
  icon1: {
    fontSize: 21,
    margin: '-0.375rem',
  },
  icon2: {
    fontSize: 25,
    margin: '-0.4375rem',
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

/**
 * The kit text field trims the text's leading off its padding only for a single font size, so a
 * responsive `fontSize` is resolved here, as v4 resolves it from the breakpoint.
 */
function useFieldFontSize(fontSize: TextInputProps['fontSize']): number | undefined {
  const mediaIndex = useMediaIndex()
  if (fontSize === undefined || typeof fontSize === 'number') return fontSize
  const value = fontSize[Math.min(mediaIndex, fontSize.length - 1)]
  return typeof value === 'number' ? value : undefined
}

function renderFieldIcon(icon: TextInputProps['icon'], fontSize: number | undefined) {
  if (!icon || isValidElement(icon) || !isValidElementType(icon)) return icon
  const Icon = icon as ElementType
  return <Icon {...stylex.props(fontSize === 1 ? styles.icon1 : styles.icon2)} />
}

export function CustomTextInput(props: CustomTextInputProps & RefAttributes<HTMLInputElement>) {
  const {
    ref,
    background,
    border,
    fontSize: fontSizeProp,
    icon,
    smallClearButton,
    xstyle,
    ...rest
  } = props
  const fontSize = useFieldFontSize(fontSizeProp)

  return (
    <Box xstyle={styles.box}>
      <TextInput
        {...rest}
        border={border}
        fontSize={fontSize}
        icon={renderFieldIcon(icon, fontSize)}
        ref={ref}
        xstyle={[
          styles.field,
          border === false && styles.borderless,
          background && styles.fieldBackground,
          styles.clearButton,
          smallClearButton && styles.clearButtonSmall,
          xstyle,
        ]}
      />
    </Box>
  )
}
