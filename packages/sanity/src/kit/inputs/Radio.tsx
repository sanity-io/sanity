import {primitives, semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type HTMLProps} from 'react'

import {sx} from '../sx'

const styles = stylex.create({
  root: {
    'appearance': 'none',
    'backgroundColor': {
      'default': semantic['--sanity-color-selectable-default-enabled-bg'],
      ':hover:not(:disabled)': semantic['--sanity-color-selectable-default-hovered-bg'],
      ':checked': semantic['--sanity-color-selectable-default-selected-bg'],
      ':disabled': semantic['--sanity-color-selectable-default-disabled-bg'],
    },
    'borderColor': {
      'default': semantic['--sanity-color-selectable-default-enabled-border'],
      ':checked': semantic['--sanity-color-selectable-default-selected-border'],
      ':disabled': semantic['--sanity-color-selectable-default-disabled-border'],
    },
    'borderRadius': '50%',
    'borderStyle': 'solid',
    'borderWidth': primitives['--sanity-size-border-width'],
    'boxSizing': 'border-box',
    'cursor': 'default',
    'display': 'inline-grid',
    'flexShrink': 0,
    'height': primitives['--sanity-size-radio'],
    'margin': 0,
    'outlineColor': semantic['--sanity-color-focus-ring'],
    'outlineOffset': 1,
    'outlineStyle': {'default': 'none', ':focus-visible': 'solid'},
    'outlineWidth': 2,
    'placeContent': 'center',
    'width': primitives['--sanity-size-radio'],
    '::after': {
      backgroundColor: {
        'default': 'transparent',
        ':checked': semantic['--sanity-color-selectable-default-selected-fg'],
      },
      borderRadius: '50%',
      content: '""',
      height: primitives['--sanity-size-radio-mark'],
      width: primitives['--sanity-size-radio-mark'],
    },
  },
  invalid: {
    backgroundColor: semantic['--sanity-color-input-invalid-enabled-bg'],
    borderColor: semantic['--sanity-color-input-invalid-enabled-border'],
  },
})

/** @public */
export interface RadioProps extends Omit<HTMLProps<HTMLInputElement>, 'as' | 'type'> {
  /** StyleX styles from the caller, applied last. */
  xstyle?: stylex.StyleXStyles
  customValidity?: string
}

/**
 * Same props as v4's `Radio`, which renders a read-only radio disabled (and marks it with
 * `data-read-only`), because a native radio ignores `readOnly` and would still change on a click or
 * an arrow key. The UI SDK `Radio` only exists inside a `RadioGroup`, and v4's call
 * sites group radios by `name` across the page, so this stays a native radio input with kit styles.
 */
export function Radio(props: RadioProps) {
  const {className, customValidity, disabled, readOnly, ref, style, xstyle, ...rest} = props
  const invalid = Boolean(customValidity)

  return (
    <input
      data-read-only={!disabled && readOnly ? '' : undefined}
      data-ui="Radio"
      {...rest}
      {...sx([styles.root, invalid && styles.invalid, xstyle], className, style)}
      aria-invalid={invalid || undefined}
      disabled={disabled || readOnly}
      readOnly={readOnly}
      ref={(node) => {
        node?.setCustomValidity(customValidity ?? '')
        if (typeof ref === 'function') return ref(node)
        if (ref) ref.current = node
        return undefined
      }}
      type="radio"
    />
  )
}
