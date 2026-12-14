import {CloseIcon} from '@sanity/icons/Close'
import {clsx} from 'clsx'
import {
  type ElementType,
  type HTMLProps,
  type MouseEvent,
  type ReactNode,
  useImperativeHandle,
  useRef,
} from 'react'

import {useTranslation} from '../../../core/i18n/hooks/useTranslation'
import {studioLocaleNamespace} from '../../../core/i18n/localeNamespaces'
import {paddingDefs, shapeDefs} from '../../props'
import {Button, type ButtonOwnProps, type ButtonProps} from '../button/Button'
import {ControlText, type ControlTextWeight} from '../internal/ControlText'
import {textWeight} from '../internal/ControlText.css'
import {inputFontSize, inputGap, inputPadding} from '../internal/inputMetrics.css'
import {renderIcon} from '../internal/renderIcon'
import {resolveControlProps} from '../internal/resolveControlProps'
import {
  fieldAffix,
  fieldBox,
  fieldClearBox,
  fieldClearButton,
  fieldIconBox,
  fieldIconLeft,
  fieldIconRight,
  fieldInput,
  fieldInputIconLeft,
  fieldInputIconRight,
  fieldInputPaddingLeft,
  fieldInputPaddingRight,
  fieldPrefix,
  fieldPresentation,
  fieldPresentationAfterPrefix,
  fieldPresentationBeforeSuffix,
  fieldRow,
  fieldSuffix,
} from '../internal/textField.css'
import {useCustomValidity} from '../internal/useCustomValidity'
import {type ControlRadius, type ControlScale} from '../types'

/** @public */
export type TextInputClearButtonProps = ButtonOwnProps &
  Omit<HTMLProps<HTMLButtonElement>, 'as' | 'onClick' | 'onMouseDown' | 'ref'>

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
export interface TextInputOwnProps {
  /** @beta */
  __unstable_disableFocusRing?: boolean
  border?: boolean
  /** @beta */
  clearButton?: boolean | TextInputClearButtonProps
  /** Sets the constraint validation message: a non-empty value marks the input invalid */
  customValidity?: string
  fontSize?: ControlScale
  icon?: ElementType | ReactNode
  iconRight?: ElementType | ReactNode
  /** @beta */
  onClear?: () => void
  padding?: ControlScale
  prefix?: ReactNode
  radius?: ControlRadius
  gap?: ControlScale
  suffix?: ReactNode
  type?: TextInputType
  weight?: ControlTextWeight
}

/** @public */
export type TextInputProps = TextInputOwnProps &
  Omit<HTMLProps<HTMLInputElement>, 'as' | 'prefix' | 'type'>

function clearButtonBoxPadding(padding: number): number {
  return padding === 0 ? 0 : padding === 1 || padding === 2 ? 1 : padding - 2
}

function clearButtonPadding(padding: number): number {
  return padding === 0 || padding === 1 ? 0 : padding === 2 ? 1 : padding - 1
}

function mapScale(scale: ControlScale, fn: (value: number) => number): ControlScale {
  return typeof scale === 'number' ? fn(scale) : scale.map(fn)
}

/** The button that clears the input. Translates its label, which `clearButton` may override. */
function ClearButton(props: ButtonProps) {
  const {t} = useTranslation(studioLocaleNamespace)
  return (
    <Button
      aria-label={t('ui-kit.text-input.clear-button.aria-label', {defaultValue: 'Clear'})}
      {...props}
    />
  )
}

/**
 * A single line text input: a native `<input>` with an optional icon, clear button, prefix and
 * suffix. The API of `@sanity/ui` v4 `TextInput`. All other props go to the `<input>`, `ref` is the
 * input.
 *
 * @public
 */
export function TextInput(props: TextInputProps) {
  const {
    __unstable_disableFocusRing,
    border = true,
    clearButton,
    customValidity,
    disabled = false,
    fontSize = 2,
    gap = 3,
    icon,
    iconRight,
    onClear,
    padding = 3,
    prefix,
    radius = 2,
    readOnly,
    ref: forwardedRef,
    suffix,
    type = 'text',
    weight,
    ...restProps
  } = props
  const ref = useRef<HTMLInputElement>(null)
  useImperativeHandle(forwardedRef, () => ref.current as HTMLInputElement, [])
  useCustomValidity(ref, customValidity)

  const hasClearButton = Boolean(clearButton)
  const hasIconRight = !hasClearButton && Boolean(iconRight)
  const metrics = resolveControlProps(
    {fontSize, padding, gap},
    {fontSize: inputFontSize, padding: inputPadding, gap: inputGap},
  )
  const shape = resolveControlProps({radius}, shapeDefs)
  const clearBoxPadding = resolveControlProps(
    {padding: mapScale(padding, clearButtonBoxPadding)},
    paddingDefs,
  )
  const clearButtonProps = typeof clearButton === 'object' ? clearButton : undefined

  function handleClearMouseDown(event: MouseEvent) {
    event.preventDefault()
    event.stopPropagation()
  }

  function handleClearClick(event: MouseEvent) {
    event.preventDefault()
    event.stopPropagation()
    onClear?.()
    ref.current?.focus()
  }

  return (
    <span data-ui="TextInput" className={fieldRow}>
      {prefix && (
        <span className={clsx(fieldAffix, fieldPrefix, shape.className)}>
          <span>{prefix}</span>
        </span>
      )}
      <span className={fieldBox}>
        <input
          data-as="input"
          data-ui="TextInput__input"
          {...restProps}
          className={clsx(
            fieldInput,
            metrics.className,
            textWeight[weight ?? 'regular'],
            icon ? fieldInputIconLeft : fieldInputPaddingLeft,
            hasClearButton || hasIconRight ? fieldInputIconRight : fieldInputPaddingRight,
            restProps.className,
          )}
          disabled={disabled}
          readOnly={readOnly}
          ref={ref}
          type={type}
        />
        <span
          data-ui="TextInput__presentation"
          data-border={border ? '' : undefined}
          data-no-focus-ring={__unstable_disableFocusRing ? '' : undefined}
          className={clsx(
            fieldPresentation,
            shape.className,
            prefix && fieldPresentationAfterPrefix,
            suffix && fieldPresentationBeforeSuffix,
          )}
        >
          {icon && (
            <span className={clsx(fieldIconBox, fieldIconLeft, metrics.className)}>
              <ControlText size={fontSize}>{renderIcon(icon)}</ControlText>
            </span>
          )}
          {hasIconRight && (
            <span className={clsx(fieldIconBox, fieldIconRight, metrics.className)}>
              <ControlText size={fontSize}>{renderIcon(iconRight)}</ControlText>
            </span>
          )}
        </span>
        {!disabled && !readOnly && clearButton && (
          <span
            className={clsx(fieldClearBox, clearBoxPadding.className)}
            data-ui="TextInput__clear"
            style={clearBoxPadding.style}
          >
            <ClearButton
              data-qa="clear-button"
              fontSize={fontSize}
              icon={CloseIcon}
              mode="bleed"
              padding={mapScale(padding, clearButtonPadding)}
              radius={radius}
              {...clearButtonProps}
              className={clsx(fieldClearButton, clearButtonProps?.className)}
              onClick={handleClearClick}
              onMouseDown={handleClearMouseDown}
            />
          </span>
        )}
      </span>
      {suffix && (
        <span className={clsx(fieldAffix, fieldSuffix, shape.className)}>
          <span>{suffix}</span>
        </span>
      )}
    </span>
  )
}
