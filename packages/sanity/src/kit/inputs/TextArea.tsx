import {primitives, semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {Textarea} from '@ui-sdk/react/textarea'
import {type ComponentPropsWithRef, useMemo, useRef} from 'react'

import {mergeRefs, useCustomValidity} from '../interactive/helpers'
import {
  fontSizeStyles,
  fieldPaddingStyles,
  type Radius,
  radiusStyles,
  type Responsive,
} from '../interactive/responsive'
import {sx} from '../sx'

const styles = stylex.create({
  root: {
    'appearance': 'none',
    'backgroundColor': {
      'default': semantic['--sanity-color-input-default-enabled-bg'],
      ':hover': semantic['--sanity-color-input-default-hovered-bg'],
    },
    'borderColor': {
      'default': semantic['--sanity-color-input-default-enabled-border'],
      ':hover': semantic['--sanity-color-input-default-hovered-border'],
    },
    'borderStyle': 'solid',
    'borderWidth': primitives['--sanity-size-border-width'],
    'boxSizing': 'border-box',
    'color': semantic['--sanity-color-input-default-enabled-fg'],
    'display': 'block',
    'fontFamily': primitives['--sanity-font-family-sans'],
    'fontWeight': primitives['--sanity-font-text-weight-regular'],
    'margin': 0,
    'outlineColor': semantic['--sanity-color-focus-ring'],
    'outlineOffset': 1,
    'outlineStyle': {'default': 'none', ':focus-visible': 'solid'},
    'outlineWidth': 2,
    'resize': 'vertical',
    'width': '100%',
    '::placeholder': {
      color: semantic['--sanity-color-input-default-enabled-placeholder'],
    },
  },
  borderless: {
    borderColor: 'transparent',
  },
  noFocusRing: {
    outlineStyle: 'none',
  },
  readOnly: {
    backgroundColor: semantic['--sanity-color-input-default-read-only-bg'],
    borderColor: semantic['--sanity-color-input-default-read-only-border'],
    color: semantic['--sanity-color-input-default-read-only-fg'],
  },
  disabled: {
    backgroundColor: semantic['--sanity-color-input-default-disabled-bg'],
    borderColor: semantic['--sanity-color-input-default-disabled-border'],
    color: semantic['--sanity-color-input-default-disabled-fg'],
  },
  invalid: {
    backgroundColor: semantic['--sanity-color-input-invalid-enabled-bg'],
    borderColor: semantic['--sanity-color-input-invalid-enabled-border'],
    color: semantic['--sanity-color-input-invalid-enabled-fg'],
  },
  medium: {fontWeight: primitives['--sanity-font-text-weight-medium']},
  semibold: {fontWeight: primitives['--sanity-font-text-weight-semibold']},
  bold: {fontWeight: primitives['--sanity-font-text-weight-bold']},
})

const WEIGHT_STYLES = {
  regular: undefined,
  medium: styles.medium,
  semibold: styles.semibold,
  bold: styles.bold,
} as const

/** @public */
export interface TextAreaProps extends Omit<
  ComponentPropsWithRef<'textarea'>,
  'as' | 'children' | 'value' | 'defaultValue' | 'onSubmit'
> {
  /** StyleX styles from the caller, applied last. */
  xstyle?: stylex.StyleXStyles
  /** @beta */
  __unstable_disableFocusRing?: boolean
  border?: boolean
  customValidity?: string
  defaultValue?: string | number
  fontSize?: Responsive<number>
  padding?: Responsive<number>
  radius?: Responsive<Radius>
  value?: string | number
  weight?: 'regular' | 'medium' | 'semibold' | 'bold'
}

/**
 * A multiline text input. Same props as v4's `TextArea`, on the UI SDK `Textarea`.
 * @internal
 */
export function TextArea(props: TextAreaProps) {
  const {
    __unstable_disableFocusRing,
    border = true,
    className,
    customValidity,
    defaultValue,
    disabled,
    fontSize = 2,
    padding = 3,
    radius = 2,
    readOnly,
    ref,
    style,
    value,
    weight = 'regular',
    xstyle,
    ...textareaProps
  } = props
  const invalid = Boolean(customValidity)
  const textareaRef = useRef<HTMLTextAreaElement | null>(null)
  const mergedRef = useMemo(() => mergeRefs(ref, textareaRef), [ref])
  useCustomValidity(() => textareaRef.current, customValidity)

  return (
    <Textarea
      data-ui="TextArea"
      {...textareaProps}
      {...sx(
        [
          styles.root,
          !border && styles.borderless,
          __unstable_disableFocusRing && styles.noFocusRing,
          readOnly && styles.readOnly,
          disabled && styles.disabled,
          invalid && styles.invalid,
          WEIGHT_STYLES[weight],
          fieldPaddingStyles(padding, fontSize),
          radiusStyles(radius),
          fontSizeStyles(fontSize),
          xstyle,
        ],
        className,
        style,
      )}
      aria-invalid={invalid || undefined}
      defaultValue={defaultValue === undefined ? undefined : String(defaultValue)}
      disabled={disabled}
      readOnly={readOnly}
      ref={mergedRef}
      value={value === undefined ? undefined : String(value)}
    />
  )
}
