import {CloseIcon} from '@sanity/icons/Close'
import {primitives, semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import {Input, InputClear, InputGroup} from '@ui-sdk/react/input'
import * as stylex from '@stylexjs/stylex'
import {
  type ComponentPropsWithRef,
  type ElementType,
  type HTMLProps,
  type ReactNode,
} from 'react'

import {
  fontSizeStyles,
  gapStyles,
  paddingStyles,
  type Radius,
  radiusStyles,
  type Responsive,
} from '../interactive/responsive'
import {renderIcon} from '../interactive/helpers'
import {sx} from '../sx'

const styles = stylex.create({
  root: {
    alignItems: 'stretch',
    boxSizing: 'border-box',
    color: semantic['--sanity-color-input-default-enabled-fg'],
    display: 'flex',
    fontFamily: primitives['--sanity-font-family-sans'],
    minWidth: 0,
    position: 'relative',
  },
  field: {
    alignItems: 'center',
    backgroundColor: {
      default: semantic['--sanity-color-input-default-enabled-bg'],
      ':hover': semantic['--sanity-color-input-default-hovered-bg'],
    },
    borderStyle: 'solid',
    borderWidth: primitives['--sanity-size-border-width'],
    borderColor: {
      default: semantic['--sanity-color-input-default-enabled-border'],
      ':hover': semantic['--sanity-color-input-default-hovered-border'],
    },
    boxSizing: 'border-box',
    display: 'flex',
    flex: 1,
    minWidth: 0,
    outlineColor: semantic['--sanity-color-focus-ring'],
    outlineOffset: 1,
    outlineStyle: {default: 'none', ':has(input:focus-visible)': 'solid'},
    outlineWidth: 2,
    position: 'relative',
  },
  fieldBorderless: {
    borderColor: 'transparent',
  },
  fieldNoFocusRing: {
    outlineStyle: 'none',
  },
  fieldReadOnly: {
    backgroundColor: semantic['--sanity-color-input-default-read-only-bg'],
    borderColor: semantic['--sanity-color-input-default-read-only-border'],
    color: semantic['--sanity-color-input-default-read-only-fg'],
  },
  fieldDisabled: {
    backgroundColor: semantic['--sanity-color-input-default-disabled-bg'],
    borderColor: semantic['--sanity-color-input-default-disabled-border'],
    color: semantic['--sanity-color-input-default-disabled-fg'],
  },
  fieldInvalid: {
    backgroundColor: semantic['--sanity-color-input-invalid-enabled-bg'],
    borderColor: semantic['--sanity-color-input-invalid-enabled-border'],
    color: semantic['--sanity-color-input-invalid-enabled-fg'],
  },
  input: {
    appearance: 'none',
    backgroundColor: 'transparent',
    borderWidth: 0,
    boxSizing: 'border-box',
    color: 'inherit',
    flex: 1,
    font: 'inherit',
    fontWeight: primitives['--sanity-font-text-weight-regular'],
    margin: 0,
    minWidth: 0,
    outlineStyle: 'none',
    padding: 0,
    '::placeholder': {
      color: semantic['--sanity-color-input-default-enabled-placeholder'],
    },
  },
  inputMedium: {
    fontWeight: primitives['--sanity-font-text-weight-medium'],
  },
  inputSemibold: {
    fontWeight: primitives['--sanity-font-text-weight-semibold'],
  },
  inputBold: {
    fontWeight: primitives['--sanity-font-text-weight-bold'],
  },
  slot: {
    alignItems: 'center',
    color: semantic['--sanity-color-surface-default-icon'],
    display: 'flex',
    flexShrink: 0,
  },
  clear: {
    alignItems: 'center',
    appearance: 'none',
    backgroundColor: {
      default: 'transparent',
      ':hover': semantic['--sanity-color-ghost-default-hovered-bg'],
    },
    borderRadius: primitives['--sanity-radius-2'],
    borderWidth: 0,
    color: semantic['--sanity-color-surface-default-icon'],
    cursor: 'default',
    display: 'flex',
    flexShrink: 0,
    font: 'inherit',
    padding: primitives['--sanity-space-1'],
  },
  affix: {
    alignItems: 'center',
    display: 'flex',
    flexShrink: 0,
  },
})

/** @public */
export interface TextInputClearButtonProps {
  'aria-label'?: string
}

/** @public */
export type TextInputType =
  | 'search'
  | 'date'
  | 'datetime-local'
  | 'email'
  | 'url'
  | 'month'
  | 'number'
  | 'password'
  | 'tel'
  | 'time'
  | 'text'
  | 'week'
  | 'color'

/** @public */
export interface TextInputProps
  extends Omit<HTMLProps<HTMLInputElement>, 'as' | 'prefix' | 'type' | 'ref' | 'size' | 'width'> {
  /** @beta */
  __unstable_disableFocusRing?: boolean
  border?: boolean
  /** @beta */
  clearButton?: boolean | TextInputClearButtonProps
  customValidity?: string
  fontSize?: Responsive<number>
  gap?: Responsive<number>
  icon?: ElementType | ReactNode
  iconRight?: ElementType | ReactNode
  /** @beta */
  onClear?: () => void
  padding?: Responsive<number>
  prefix?: ReactNode
  radius?: Responsive<Radius>
  suffix?: ReactNode
  type?: TextInputType
  weight?: 'regular' | 'medium' | 'semibold' | 'bold'
  ref?: ComponentPropsWithRef<'input'>['ref']
}

const WEIGHT_STYLES = {
  regular: undefined,
  medium: styles.inputMedium,
  semibold: styles.inputSemibold,
  bold: styles.inputBold,
} as const

/** Single line text input. Same props as v4's `TextInput`, on the UI SDK `Input`. */
export function TextInput(props: TextInputProps) {
  const {
    __unstable_disableFocusRing,
    border = true,
    className,
    clearButton,
    customValidity,
    disabled,
    fontSize = 2,
    gap = 3,
    icon,
    iconRight,
    onClear,
    padding = 3,
    prefix,
    radius = 2,
    readOnly,
    ref,
    style,
    suffix,
    type,
    weight = 'regular',
    ...inputProps
  } = props

  const invalid = Boolean(customValidity)
  const hasClear = Boolean(clearButton) && !disabled && !readOnly
  const clearProps = typeof clearButton === 'object' ? clearButton : undefined

  const fieldProps = sx(
    [
      styles.field,
      !border && styles.fieldBorderless,
      readOnly && styles.fieldReadOnly,
      disabled && styles.fieldDisabled,
      invalid && styles.fieldInvalid,
      __unstable_disableFocusRing && styles.fieldNoFocusRing,
      paddingStyles(padding),
      radiusStyles(radius),
      fontSizeStyles(fontSize),
      gapStyles(gap),
    ],
  )

  return (
    <div {...sx(styles.root, className, style)} data-ui="TextInput">
      {prefix ? <span {...sx(styles.affix)}>{prefix}</span> : null}
      <InputGroup {...fieldProps}>
        {icon ? <span {...sx(styles.slot)}>{renderIcon(icon)}</span> : null}
        <Input
          {...inputProps}
          {...sx([styles.input, WEIGHT_STYLES[weight]])}
          aria-invalid={invalid || undefined}
          disabled={disabled}
          readOnly={readOnly}
          ref={ref}
          type={type}
        />
        {hasClear ? (
          <InputClear
            {...sx(styles.clear)}
            aria-label={clearProps?.['aria-label'] ?? 'Clear'}
            onClick={onClear}
          >
            <CloseIcon />
          </InputClear>
        ) : null}
        {iconRight ? <span {...sx(styles.slot)}>{renderIcon(iconRight)}</span> : null}
      </InputGroup>
      {suffix ? <span {...sx(styles.affix)}>{suffix}</span> : null}
    </div>
  )
}
