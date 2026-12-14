import {CloseIcon} from '@sanity/icons/Close'
import {
  Icon,
  type Responsive,
  TextInput as UITextInput,
  type TextInputProps as UITextInputProps,
} from '@sanity/ui'
import {clsx} from 'clsx'
import {
  type ComponentProps,
  type ElementType,
  isValidElement,
  type MouseEvent,
  type ReactNode,
  useCallback,
  useRef,
} from 'react'

import {useTranslation} from '../../core/i18n/hooks/useTranslation'
import {Button} from '../button/Button'
import {useCustomValidity} from '../hooks/useCustomValidity'
import {
  borderless,
  clearSlot,
  field,
  iconRightSlot,
  iconSlot,
  input,
  prefixBox,
  root,
  suffixBox,
} from './TextInput.css'

/** The props of the button that clears the input, on top of its defaults. @internal */
export type TextInputClearButtonProps = {
  'aria-label'?: string
  'className'?: string
  'icon'?: ElementType | ReactNode
}

/**
 * `@sanity/ui` 5's `TextInput` is a plain input, and its type size, radius and spacing are fixed:
 * the v4 `fontSize`, `radius`, `weight`, `space` and `gap` props do not exist anymore, and
 * `padding` maps to `density`.
 *
 * @internal
 */
export type TextInputProps = Omit<ComponentProps<'input'>, 'type' | 'prefix' | 'size'> & {
  /** Draws the input's border. Pass `false` for a field that sits in a toolbar or a menu. */
  border?: boolean
  /** Shows a button that clears the input, and takes props for that button. */
  clearButton?: boolean | TextInputClearButtonProps
  /** Marks the input as invalid with this message, and sets it as the input's custom validity. */
  customValidity?: string
  density?: UITextInputProps['density']
  hasError?: boolean
  /** Leads the input. */
  icon?: ElementType | ReactNode
  /** Ends the input, unless there is a clear button. */
  iconRight?: ElementType | ReactNode
  /** Called when the clear button is pressed. */
  onClear?: () => void
  /** v4's `padding`: `3` and up is the `loose` density. */
  padding?: Responsive<0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9>
  /** Text in a box before the input. */
  prefix?: ReactNode
  /** Text in a box after the input. */
  suffix?: ReactNode
  type?: UITextInputProps['type']
}

function densityFromPadding(padding: TextInputProps['padding']): UITextInputProps['density'] {
  const value = Array.isArray(padding) ? padding[0] : padding
  return typeof value === 'number' && value >= 3 ? 'loose' : undefined
}

function renderIcon(icon: ElementType | ReactNode) {
  if (isValidElement(icon)) return <Icon icon={icon as never} size={1} />
  if (typeof icon === 'function' || (typeof icon === 'object' && icon !== null)) {
    return <Icon icon={icon as ElementType as never} size={1} />
  }
  return null
}

/**
 * The studio's text input: `@sanity/ui` 5's `TextInput` with the v4 conveniences the studio
 * relies on: `icon`, `iconRight`, `prefix`, `suffix`, a clear button and `customValidity`.
 *
 * @internal
 */
export function TextInput({
  border = true,
  className,
  clearButton,
  customValidity,
  density,
  disabled,
  hasError,
  icon,
  iconRight,
  onClear,
  padding,
  prefix,
  readOnly,
  ref,
  suffix,
  ...rest
}: TextInputProps) {
  const {t} = useTranslation()
  const inputRef = useRef<HTMLInputElement | null>(null)
  const customValidityRef = useCustomValidity<HTMLInputElement>(customValidity, ref)
  const setInputRef = useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node
      customValidityRef(node)
    },
    [customValidityRef],
  )

  const resolvedDensity = density ?? densityFromPadding(padding)
  const showClear = Boolean(clearButton) && !disabled && !readOnly
  const iconNode = icon ? renderIcon(icon) : null
  const iconRightNode = !showClear && iconRight ? renderIcon(iconRight) : null

  // The input sits at the same place in the tree whichever slots are around it, so toggling a slot
  // never replaces the element: focus, selection, validity and refs stay with it.
  const element = (
    <UITextInput
      {...rest}
      className={clsx(!border && borderless, input, className)}
      data-has-icon={iconNode ? '' : undefined}
      data-has-icon-right={iconRightNode || showClear ? '' : undefined}
      data-has-prefix={prefix ? '' : undefined}
      data-has-suffix={suffix ? '' : undefined}
      density={resolvedDensity}
      disabled={disabled}
      hasError={hasError || Boolean(customValidity)}
      readOnly={readOnly}
      ref={setInputRef}
    />
  )

  const clearProps = typeof clearButton === 'object' ? clearButton : undefined
  const handleClearMouseDown = (event: MouseEvent) => {
    // Keeps the focus in the input
    event.preventDefault()
    event.stopPropagation()
  }
  const handleClear = (event: MouseEvent) => {
    event.preventDefault()
    event.stopPropagation()
    onClear?.()
    inputRef.current?.focus()
  }

  return (
    <span className={root} data-ui="TextInput__root">
      {prefix ? <span className={prefixBox}>{prefix}</span> : null}
      <span className={field}>
        {iconNode ? <span className={iconSlot}>{iconNode}</span> : null}
        {element}
        {iconRightNode ? <span className={iconRightSlot}>{iconRightNode}</span> : null}
        {showClear ? (
          <span className={clearSlot}>
            <Button
              aria-label={t('common.text-input.clear-button.aria-label')}
              data-qa="clear-button"
              icon={CloseIcon}
              mode="bleed"
              {...clearProps}
              onClick={handleClear}
              onMouseDown={handleClearMouseDown}
              tooltipProps={null}
            />
          </span>
        ) : null}
      </span>
      {suffix ? <span className={suffixBox}>{suffix}</span> : null}
    </span>
  )
}
