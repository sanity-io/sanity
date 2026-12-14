import {CloseIcon} from '@sanity/icons/Close'
import {type StyleXStyles} from '@stylexjs/stylex'
import {Input, InputClear, InputGroup} from '@ui-sdk/react/input'
import {
  type ComponentPropsWithRef,
  type ElementType,
  type HTMLProps,
  type ReactNode,
  type RefObject,
  type SyntheticEvent,
  useMemo,
  useRef,
} from 'react'

import {useTranslation} from '../../core/i18n/hooks/useTranslation'
import {fieldStyles} from '../interactive/fieldStyles'
import {mergeRefs, renderIcon, useCustomValidity} from '../interactive/helpers'
import {
  fieldIconStyles,
  fontSizeStyles,
  gapStyles,
  fieldClearStyles,
  fieldPaddingStyles,
  type Radius,
  radiusStyles,
  type Responsive,
} from '../interactive/responsive'
import {sx} from '../sx'

/**
 * The props of the clear button, as v4 takes them: native button props (`aria-label`, `className`,
 * `data-*`, ...) go onto the button, and `icon` replaces the cross.
 * @public
 */
export interface TextInputClearButtonProps extends Omit<
  HTMLProps<HTMLButtonElement>,
  'as' | 'children' | 'onClick' | 'onMouseDown' | 'ref' | 'size' | 'type'
> {
  icon?: ElementType | ReactNode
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

function containPress(event: SyntheticEvent) {
  event.preventDefault()
  event.stopPropagation()
}

/**
 * The clear button, as v4 has it: the press is contained (it never blurs the input or reaches a
 * parent), `onClear` runs, and focus stays in the native input. The caller's button props go onto
 * the button, and its label defaults to the studio's translation of v4's "Clear".
 */
function ClearButton(props: {
  buttonProps?: TextInputClearButtonProps
  fontSize: Responsive<number>
  input: RefObject<HTMLInputElement | null>
  onClear?: () => void
  padding: Responsive<number>
  radius: Responsive<Radius>
}) {
  const {buttonProps, fontSize, input, onClear, padding, radius} = props
  const {t} = useTranslation()
  const {className, icon, style, ...rest} = buttonProps ?? {}
  return (
    <InputClear
      aria-label={t('common.clear-button.aria-label')}
      data-qa="clear-button"
      {...(rest as object)}
      {...sx([styles.clear, fieldClearStyles(padding, fontSize, radius)], className, style)}
      onClick={(event) => {
        // Not `preventDefault()`: the UI SDK clears the input unless the click was prevented
        event.stopPropagation()
        onClear?.()
        input.current?.focus()
      }}
      onMouseDown={containPress}
    >
      {icon ? renderIcon(icon) : <CloseIcon />}
    </InputClear>
  )
}

/**
 * Single line text input. Same props as v4's `TextInput`, on the UI SDK `Input`. As in v4,
 * `className` and `style` go to the native input and `xstyle` to the kit surface around it, a
 * `clearButton` replaces `iconRight`, and its button (shown while there is text and the input is
 * editable) calls `onClear` and keeps focus in the input.
 * @internal
 */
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
    type = 'text',
    value,
    weight = 'regular',
    xstyle,
    ...inputProps
  } = props

  const invalid = Boolean(customValidity)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const mergedRef = useMemo(() => mergeRefs(ref, inputRef), [ref])
  useCustomValidity(() => inputRef.current, customValidity)
  const showClear = Boolean(clearButton) && !disabled && !readOnly
  const clearProps = typeof clearButton === 'object' ? clearButton : undefined

  const slotStyles = [styles.slot, fieldIconStyles(fontSize)]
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
    prefix ? styles.fieldAfterPrefix : null,
    suffix ? styles.fieldBeforeSuffix : null,
  ])
  const affixRadius = radiusStyles(radius)

  return (
    <div {...sx([styles.root, xstyle])} data-ui="TextInput">
      {prefix ? (
        <span {...sx([styles.affix, affixRadius, styles.prefix])}>
          <span {...sx(styles.affixContent)}>{prefix}</span>
        </span>
      ) : null}
      <InputGroup {...fieldProps}>
        {icon ? <span {...sx(slotStyles)}>{renderIcon(icon)}</span> : null}
        <Input
          data-ui="TextInput__input"
          {...inputProps}
          {...sx([styles.input, WEIGHT_STYLES[weight]], className, style)}
          aria-invalid={invalid || undefined}
          defaultValue={defaultValue === undefined ? undefined : String(defaultValue)}
          disabled={disabled}
          readOnly={readOnly}
          ref={mergedRef}
          type={type}
          value={value === undefined ? undefined : String(value)}
        />
        {showClear ? (
          <ClearButton
            buttonProps={clearProps}
            fontSize={fontSize}
            input={inputRef}
            onClear={onClear}
            padding={padding}
            radius={radius}
          />
        ) : null}
        {iconRight && !clearButton ? (
          <span {...sx(slotStyles)}>{renderIcon(iconRight)}</span>
        ) : null}
      </InputGroup>
      {suffix ? (
        <span {...sx([styles.affix, affixRadius, styles.suffix])}>
          <span {...sx(styles.affixContent)}>{suffix}</span>
        </span>
      ) : null}
    </div>
  )
}
