import {CloseIcon} from '@sanity/icons/Close'
import {type StyleXStyles} from '@stylexjs/stylex'
import {Input, InputClear, InputGroup} from '@ui-sdk/react/input'
import {
  type ComponentPropsWithRef,
  type ElementType,
  type HTMLProps,
  type ReactNode,
  useMemo,
  useRef,
} from 'react'

import {useTranslation} from '../../core/i18n/hooks/useTranslation'
import {fieldStyles} from '../interactive/fieldStyles'
import {mergeRefs, renderIcon, useCustomValidity} from '../interactive/helpers'
import {
  fontSizeStyles,
  gapStyles,
  fieldPaddingStyles,
  type Radius,
  radiusStyles,
  type Responsive,
} from '../interactive/responsive'
import {sx} from '../sx'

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
export interface TextInputProps extends Omit<
  HTMLProps<HTMLInputElement>,
  'as' | 'prefix' | 'type' | 'ref' | 'size' | 'width' | 'value' | 'defaultValue'
> {
  /** StyleX styles from the caller, applied last. */
  xstyle?: StyleXStyles
  /** @beta */
  __unstable_disableFocusRing?: boolean
  border?: boolean
  /** @beta */
  clearButton?: boolean | TextInputClearButtonProps
  customValidity?: string
  defaultValue?: string | number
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
  value?: string | number
  weight?: 'regular' | 'medium' | 'semibold' | 'bold'
  ref?: ComponentPropsWithRef<'input'>['ref']
}

const styles = fieldStyles

const WEIGHT_STYLES = {
  regular: undefined,
  medium: styles.inputMedium,
  semibold: styles.inputSemibold,
  bold: styles.inputBold,
} as const

/** The clear button, named by the caller's label or else the studio's translation of v4's "Clear". */
function ClearButton(props: {label?: string; onClick?: () => void}) {
  const {t} = useTranslation()
  return (
    <InputClear
      {...sx(styles.clear)}
      aria-label={props.label ?? t('common.clear-button.aria-label')}
      onClick={props.onClick}
    >
      <CloseIcon />
    </InputClear>
  )
}

/** Single line text input. Same props as v4's `TextInput`, on the UI SDK `Input`. */
export function TextInput(props: TextInputProps) {
  const {
    __unstable_disableFocusRing,
    border = true,
    className,
    clearButton,
    customValidity,
    defaultValue,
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
    value,
    weight = 'regular',
    xstyle,
    ...inputProps
  } = props

  const invalid = Boolean(customValidity)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const mergedRef = useMemo(() => mergeRefs(ref, inputRef), [ref])
  useCustomValidity(() => inputRef.current, customValidity)
  const hasClear = Boolean(clearButton) && !disabled && !readOnly
  const clearProps = typeof clearButton === 'object' ? clearButton : undefined

  const fieldProps = sx([
    styles.field,
    !border && styles.fieldBorderless,
    readOnly && styles.fieldReadOnly,
    disabled && styles.fieldDisabled,
    invalid && styles.fieldInvalid,
    __unstable_disableFocusRing && styles.fieldNoFocusRing,
    fieldPaddingStyles(padding, fontSize),
    radiusStyles(radius),
    fontSizeStyles(fontSize),
    gapStyles(gap),
  ])

  return (
    <div {...sx([styles.root, xstyle], className, style)} data-ui="TextInput">
      {prefix ? <span {...sx(styles.affix)}>{prefix}</span> : null}
      <InputGroup {...fieldProps}>
        {icon ? <span {...sx(styles.slot)}>{renderIcon(icon)}</span> : null}
        <Input
          {...inputProps}
          {...sx([styles.input, WEIGHT_STYLES[weight]])}
          aria-invalid={invalid || undefined}
          defaultValue={defaultValue === undefined ? undefined : String(defaultValue)}
          disabled={disabled}
          readOnly={readOnly}
          ref={mergedRef}
          type={type}
          value={value === undefined ? undefined : String(value)}
        />
        {hasClear ? <ClearButton label={clearProps?.['aria-label']} onClick={onClear} /> : null}
        {iconRight ? <span {...sx(styles.slot)}>{renderIcon(iconRight)}</span> : null}
      </InputGroup>
      {suffix ? <span {...sx(styles.affix)}>{suffix}</span> : null}
    </div>
  )
}
