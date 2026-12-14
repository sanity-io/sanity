import {Icon} from '@astryxdesign/core/Icon'
import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {CheckmarkIcon} from '@sanity/icons/Checkmark'
import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {RemoveIcon} from '@sanity/icons/Remove'
import * as stylex from '@stylexjs/stylex'
import {
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
  type Ref,
  useEffect,
  useImperativeHandle,
  useRef,
} from 'react'

import {mergeStyleXProps} from '../../components/mergeStyleXProps'

/*
 * Native form controls for the studio's inputs.
 *
 * Astryx's inputs render their own label, status box and description, take a value instead of a
 * change event, and have no custom validity, so they can not stand in for the controls a studio
 * input hands its `elementProps` to (an id the field label points at, an event based `onChange`,
 * a ref to the element). These are the native elements, drawn with StyleX and the
 * `--sanity-color-input-*` tokens.
 */

const FOCUS_RING = `var(--card-focus-ring-color, ${semantic['--sanity-color-focus-ring']})`
const RING = `inset 0 0 0 ${semantic['--sanity-focus-ring-width']} ${FOCUS_RING}`

const SHADOW_0: string = `inset 0 0 0 1px ${semantic['--sanity-color-input-default-enabled-border']}`
const SHADOW_1: string = `inset 0 0 0 1px ${semantic['--sanity-color-input-default-hovered-border']}`
const SHADOW_2: string = `${RING}, inset 0 0 0 1px ${semantic['--sanity-color-input-default-enabled-border']}`
const SHADOW_3: string = `inset 0 0 0 1px ${semantic['--sanity-color-input-invalid-enabled-border']}`
const SHADOW_4: string = `inset 0 0 0 1px ${semantic['--sanity-color-input-invalid-hovered-border']}`
const SHADOW_5: string = `${RING}, inset 0 0 0 1px ${semantic['--sanity-color-input-invalid-enabled-border']}`
const SHADOW_6: string = `inset 0 0 0 1px ${semantic['--sanity-color-input-default-read-only-border']}`
const SHADOW_7: string = `${RING}, inset 0 0 0 1px ${semantic['--sanity-color-input-default-read-only-border']}`
const SHADOW_8: string = `inset 0 0 0 1px ${semantic['--sanity-color-input-invalid-read-only-border']}`
const SHADOW_9: string = `${RING}, inset 0 0 0 1px ${semantic['--sanity-color-input-invalid-read-only-border']}`
const SHADOW_10: string = `inset 0 0 0 1px ${semantic['--sanity-color-input-default-disabled-border']}`
const SHADOW_11: string = `inset 0 0 0 1px ${semantic['--sanity-color-input-invalid-disabled-border']}`
const SHADOW_12: string = `inset 0 0 0 1px ${semantic['--sanity-color-input-default-enabled-fg']}`
const SHADOW_13: string = `0 0 0 1px ${semantic['--sanity-color-input-default-enabled-bg']}, 0 0 0 2px ${FOCUS_RING}`
const SHADOW_14: string = `inset 0 0 0 1px ${semantic['--sanity-color-input-invalid-enabled-muted-bg']}`

const fieldStyles = stylex.create({
  base: {
    '::placeholder': {
      color: 'inherit',
      opacity: 0.6,
    },
    'appearance': 'none',
    'borderRadius': primitives['--sanity-radius-2'],
    'borderWidth': 0,
    'boxSizing': 'border-box',
    'display': 'block',
    'fontFamily': 'inherit',
    'fontSize': primitives['--sanity-font-text-2-font-size'],
    'fontWeight': 400,
    'letterSpacing': primitives['--sanity-font-text-2-letter-spacing'],
    'lineHeight': primitives['--sanity-font-text-2-line-height'],
    'margin': 0,
    'outline': 'none',
    'paddingBottom': `calc(${primitives['--sanity-space-3']} - ${primitives['--sanity-font-text-2-descender']})`,
    'paddingLeft': primitives['--sanity-space-3'],
    'paddingRight': primitives['--sanity-space-3'],
    'paddingTop': `calc(${primitives['--sanity-space-3']} - ${primitives['--sanity-font-text-2-ascender']})`,
    'width': '100%',
  },
  select: {
    paddingRight: `calc(${primitives['--sanity-space-3']} + 21px)`,
  },
  textarea: {
    resize: 'vertical',
  },
  enabled: {
    '::placeholder': {color: semantic['--sanity-color-input-default-enabled-placeholder']},
    'backgroundColor': semantic['--sanity-color-input-default-enabled-bg'],
    'boxShadow': {
      'default': SHADOW_0,
      ':hover': SHADOW_1,
      ':focus': SHADOW_2,
    },
    'color': semantic['--sanity-color-input-default-enabled-fg'],
  },
  enabledInvalid: {
    '::placeholder': {color: semantic['--sanity-color-input-invalid-enabled-placeholder']},
    'backgroundColor': semantic['--sanity-color-input-invalid-enabled-bg'],
    'boxShadow': {
      'default': SHADOW_3,
      ':hover': SHADOW_4,
      ':focus': SHADOW_5,
    },
    'color': semantic['--sanity-color-input-invalid-enabled-fg'],
  },
  readOnly: {
    '::placeholder': {color: semantic['--sanity-color-input-default-read-only-placeholder']},
    'backgroundColor': semantic['--sanity-color-input-default-read-only-bg'],
    'boxShadow': {
      'default': SHADOW_6,
      ':focus': SHADOW_7,
    },
    'color': semantic['--sanity-color-input-default-read-only-fg'],
  },
  readOnlyInvalid: {
    '::placeholder': {color: semantic['--sanity-color-input-invalid-read-only-placeholder']},
    'backgroundColor': semantic['--sanity-color-input-invalid-read-only-bg'],
    'boxShadow': {
      'default': SHADOW_8,
      ':focus': SHADOW_9,
    },
    'color': semantic['--sanity-color-input-invalid-read-only-fg'],
  },
  disabled: {
    '::placeholder': {color: semantic['--sanity-color-input-default-disabled-placeholder']},
    'backgroundColor': semantic['--sanity-color-input-default-disabled-bg'],
    'boxShadow': SHADOW_10,
    'color': semantic['--sanity-color-input-default-disabled-fg'],
  },
  disabledInvalid: {
    '::placeholder': {color: semantic['--sanity-color-input-invalid-disabled-placeholder']},
    'backgroundColor': semantic['--sanity-color-input-invalid-disabled-bg'],
    'boxShadow': SHADOW_11,
    'color': semantic['--sanity-color-input-invalid-disabled-fg'],
  },
})

function fieldState(props: {disabled?: boolean; readOnly?: boolean; invalid: boolean}) {
  const {disabled, readOnly, invalid} = props

  if (disabled) return invalid ? fieldStyles.disabledInvalid : fieldStyles.disabled
  if (readOnly) return invalid ? fieldStyles.readOnlyInvalid : fieldStyles.readOnly
  return invalid ? fieldStyles.enabledInvalid : fieldStyles.enabled
}

/** Keeps the custom validity message of a native control in step with `customValidity`. */
function useCustomValidity(
  ref: {current: {setCustomValidity: (message: string) => void} | null},
  customValidity: string | undefined,
) {
  useEffect(() => {
    ref.current?.setCustomValidity(customValidity || '')
  }, [customValidity, ref])
}

/** @internal */
export type NativeTextFieldProps = Omit<ComponentProps<'input'>, 'ref'> & {
  customValidity?: string
  ref?: Ref<HTMLInputElement>
}

/**
 * A single line text input. It has the height of a `@sanity/ui` v4 `TextInput` and takes the
 * validation error as `customValidity`.
 *
 * @internal
 */
export function NativeTextField(props: NativeTextFieldProps) {
  const {customValidity, className, disabled, readOnly, ref, style, type = 'text', ...rest} = props
  const inputRef = useRef<HTMLInputElement | null>(null)
  useImperativeHandle<HTMLInputElement | null, HTMLInputElement | null>(ref, () => inputRef.current)
  useCustomValidity(inputRef, customValidity)

  return (
    <input
      data-error={customValidity ? '' : undefined}
      data-read-only={readOnly ? '' : undefined}
      data-ui="TextInput"
      {...rest}
      {...mergeStyleXProps(
        stylex.props(
          fieldStyles.base,
          fieldState({disabled, readOnly, invalid: Boolean(customValidity)}),
        ),
        {className, style},
      )}
      disabled={disabled}
      readOnly={readOnly}
      ref={inputRef}
      type={type}
    />
  )
}

/** @internal */
export type NativeTextAreaProps = Omit<ComponentProps<'textarea'>, 'ref'> & {
  customValidity?: string
  ref?: Ref<HTMLTextAreaElement>
}

/**
 * A multiline text input, resizable vertically.
 *
 * @internal
 */
export function NativeTextArea(props: NativeTextAreaProps) {
  const {customValidity, className, disabled, readOnly, ref, style, ...rest} = props
  const textAreaRef = useRef<HTMLTextAreaElement | null>(null)
  useImperativeHandle<HTMLTextAreaElement | null, HTMLTextAreaElement | null>(
    ref,
    () => textAreaRef.current,
  )
  useCustomValidity(textAreaRef, customValidity)

  return (
    <textarea
      data-error={customValidity ? '' : undefined}
      data-read-only={readOnly ? '' : undefined}
      data-as="textarea"
      data-ui="TextArea__input"
      {...rest}
      {...mergeStyleXProps(
        stylex.props(
          fieldStyles.base,
          fieldStyles.textarea,
          fieldState({disabled, readOnly, invalid: Boolean(customValidity)}),
        ),
        {className, style},
      )}
      disabled={disabled}
      readOnly={readOnly}
      ref={textAreaRef}
    />
  )
}

const selectStyles = stylex.create({
  root: {
    display: 'block',
    position: 'relative',
    width: '100%',
  },
  icon: {
    color: 'inherit',
    height: '21px',
    margin: 0,
    pointerEvents: 'none',
    position: 'absolute',
    right: primitives['--sanity-space-2'],
    top: '50%',
    transform: 'translateY(-50%)',
    width: '21px',
  },
})

/** @internal */
export type NativeSelectProps = Omit<ComponentProps<'select'>, 'ref' | 'readOnly'> & {
  customValidity?: string
  readOnly?: boolean
  ref?: Ref<HTMLSelectElement>
}

/**
 * A native select with the chevron of a `@sanity/ui` v4 `Select`. A native select has no read-only
 * state, so `readOnly` disables it.
 *
 * @internal
 */
export function NativeSelect(props: NativeSelectProps) {
  const {customValidity, className, disabled, readOnly, ref, style, children, ...rest} = props
  const selectRef = useRef<HTMLSelectElement | null>(null)
  useImperativeHandle<HTMLSelectElement | null, HTMLSelectElement | null>(
    ref,
    () => selectRef.current,
  )
  useCustomValidity(selectRef, customValidity)

  return (
    <span {...stylex.props(selectStyles.root)} data-ui="Select">
      <select
        data-error={customValidity ? '' : undefined}
        data-read-only={readOnly ? '' : undefined}
        {...rest}
        {...mergeStyleXProps(
          stylex.props(
            fieldStyles.base,
            fieldStyles.select,
            fieldState({
              disabled: disabled || readOnly,
              readOnly,
              invalid: Boolean(customValidity),
            }),
          ),
          {className, style},
        )}
        disabled={disabled || readOnly}
        ref={selectRef}
      >
        {children}
      </select>
      <Icon icon={ChevronDownIcon} size="md" xstyle={selectStyles.icon} />
    </span>
  )
}

const controlStyles = stylex.create({
  root: {
    display: 'inline-block',
    flexShrink: 0,
    position: 'relative',
  },
  input: {
    appearance: 'none',
    borderWidth: 0,
    height: '100%',
    left: 0,
    margin: 0,
    opacity: 0,
    outline: 'none',
    padding: 0,
    position: 'absolute',
    top: 0,
    width: '100%',
    zIndex: 1,
  },
  checkboxBox: {
    alignItems: 'center',
    borderRadius: primitives['--sanity-radius-2'],
    boxSizing: 'border-box',
    display: 'flex',
    height: '17px',
    justifyContent: 'center',
    lineHeight: 1,
    position: 'relative',
    width: '17px',
  },
  radioBox: {
    borderRadius: '50%',
    boxSizing: 'border-box',
    display: 'block',
    height: '17px',
    position: 'relative',
    width: '17px',
  },
  radioMark: {
    borderRadius: '50%',
    height: '9px',
    left: '4px',
    position: 'absolute',
    top: '4px',
    width: '9px',
  },
  glyph: {
    display: 'block',
    height: '100%',
    left: 0,
    position: 'absolute',
    top: 0,
    width: '100%',
  },
  switchTrack: {
    borderRadius: '8.5px',
    boxSizing: 'border-box',
    display: 'block',
    height: '17px',
    position: 'relative',
    width: '25px',
  },
  switchThumb: {
    borderRadius: '3.5px',
    height: '7px',
    left: '5px',
    position: 'absolute',
    top: '5px',
    transform: 'translate3d(0, 0, 0)',
    transitionDuration: '150ms',
    transitionProperty: 'transform',
    transitionTimingFunction: 'ease-out',
    width: '7px',
  },
  switchThumbChecked: {
    transform: 'translate3d(8px, 0, 0)',
  },
  switchThumbIndeterminate: {
    transform: 'translate3d(4px, 0, 0)',
  },
  // The box is a sibling of the input, which is where the focus ring and states are read from
  boxOff: {
    backgroundColor: {
      default: semantic['--sanity-color-input-default-enabled-bg'],
    },
    boxShadow: {
      default: SHADOW_0,
      [stylex.when.siblingBefore(':focus-visible')]: SHADOW_2,
    },
    color: semantic['--sanity-color-input-default-enabled-bg'],
  },
  boxOn: {
    backgroundColor: semantic['--sanity-color-input-default-enabled-fg'],
    boxShadow: {
      default: SHADOW_12,
      [stylex.when.siblingBefore(':focus-visible')]: SHADOW_13,
    },
    color: semantic['--sanity-color-input-default-enabled-bg'],
  },
  boxErrorOff: {
    backgroundColor: semantic['--sanity-color-input-invalid-enabled-border'],
    boxShadow: SHADOW_14,
    color: semantic['--sanity-color-input-default-disabled-fg'],
  },
  boxErrorOn: {
    backgroundColor: semantic['--sanity-color-input-invalid-enabled-muted-bg'],
    color: semantic['--sanity-color-input-default-enabled-bg'],
  },
  boxReadOnlyOff: {
    backgroundColor: semantic['--sanity-color-input-default-read-only-bg'],
    boxShadow: SHADOW_6,
    color: semantic['--sanity-color-input-default-read-only-fg'],
  },
  boxReadOnlyOn: {
    backgroundColor: semantic['--sanity-color-input-default-read-only-muted-bg'],
    boxShadow: SHADOW_6,
    color: semantic['--sanity-color-input-default-read-only-fg'],
  },
  boxDisabledOff: {
    backgroundColor: semantic['--sanity-color-input-default-disabled-bg'],
    boxShadow: SHADOW_10,
    color: semantic['--sanity-color-input-default-disabled-fg'],
  },
  boxDisabledOn: {
    backgroundColor: semantic['--sanity-color-input-default-disabled-muted-bg'],
    boxShadow: SHADOW_10,
    color: semantic['--sanity-color-input-default-disabled-fg'],
  },
  markOn: {
    backgroundColor: semantic['--sanity-color-input-default-enabled-fg'],
  },
  markReadOnly: {
    backgroundColor: semantic['--sanity-color-input-default-read-only-fg'],
  },
  markDisabled: {
    backgroundColor: semantic['--sanity-color-input-default-disabled-fg'],
  },
  hidden: {
    opacity: 0,
  },
  shown: {
    opacity: 1,
  },
  // The track and thumb of a switch
  trackOff: {
    backgroundColor: {
      'default': semantic['--sanity-color-input-default-enabled-border'],
      ':hover': semantic['--sanity-color-input-default-hovered-border'],
    },
  },
  trackOn: {
    backgroundColor: semantic['--sanity-color-input-default-enabled-fg'],
  },
  trackReadOnly: {
    backgroundColor: semantic['--sanity-color-input-default-read-only-border'],
  },
  trackReadOnlyOn: {
    backgroundColor: semantic['--sanity-color-input-default-read-only-fg'],
  },
  trackDisabled: {
    backgroundColor: semantic['--sanity-color-input-default-disabled-border'],
  },
  thumbOff: {
    backgroundColor: semantic['--sanity-color-input-default-enabled-bg'],
  },
  thumbReadOnly: {
    backgroundColor: semantic['--sanity-color-input-default-read-only-bg'],
  },
  thumbReadOnlyOn: {
    backgroundColor: semantic['--sanity-color-input-default-read-only-bg'],
  },
  thumbDisabled: {
    backgroundColor: semantic['--sanity-color-input-default-disabled-bg'],
  },
  switchFocus: {
    boxShadow: {
      default: null,
      [stylex.when.siblingBefore(':focus-visible')]: SHADOW_13,
    },
  },
})

type ControlProps = Omit<ComponentProps<'input'>, 'ref' | 'type' | 'style'> & {
  customValidity?: string
  ref?: Ref<HTMLInputElement>
  style?: CSSProperties
}

function ControlInput(
  props: ControlProps & {type: 'checkbox' | 'radio'; indeterminate?: boolean; children: ReactNode},
) {
  const {
    children,
    customValidity,
    disabled,
    indeterminate,
    readOnly,
    ref,
    className,
    style,
    type,
    ...rest
  } = props
  const inputRef = useRef<HTMLInputElement | null>(null)
  useImperativeHandle<HTMLInputElement | null, HTMLInputElement | null>(ref, () => inputRef.current)
  useCustomValidity(inputRef, customValidity)

  useEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = Boolean(indeterminate)
  }, [indeterminate])

  return (
    <span
      {...mergeStyleXProps(stylex.props(controlStyles.root), {className, style})}
      data-ui={type === 'checkbox' ? 'Checkbox' : 'Radio'}
    >
      <input
        data-error={customValidity ? '' : undefined}
        data-read-only={!disabled && readOnly ? '' : undefined}
        {...rest}
        {...stylex.props(controlStyles.input, stylex.defaultMarker())}
        disabled={disabled || readOnly}
        readOnly={readOnly}
        ref={inputRef}
        type={type}
      />
      {children}
    </span>
  )
}

function boxStyle(props: {
  checked: boolean
  disabled?: boolean
  readOnly?: boolean
  invalid: boolean
}) {
  const {checked, disabled, readOnly, invalid} = props

  if (disabled) return checked ? controlStyles.boxDisabledOn : controlStyles.boxDisabledOff
  if (readOnly) return checked ? controlStyles.boxReadOnlyOn : controlStyles.boxReadOnlyOff
  if (invalid) return checked ? controlStyles.boxErrorOn : controlStyles.boxErrorOff
  return checked ? controlStyles.boxOn : controlStyles.boxOff
}

/** @internal */
export type NativeCheckboxProps = ControlProps & {
  checked?: boolean
  indeterminate?: boolean
}

/**
 * A checkbox of 17px, with the checkmark of a `@sanity/ui` v4 `Checkbox`.
 *
 * @internal
 */
export function NativeCheckbox(props: NativeCheckboxProps) {
  const {checked = false, indeterminate = false, ...rest} = props
  const invalid = Boolean(props.customValidity)

  return (
    <ControlInput {...rest} checked={checked} indeterminate={indeterminate} type="checkbox">
      <span
        aria-hidden
        {...stylex.props(
          controlStyles.checkboxBox,
          boxStyle({
            checked: checked || indeterminate,
            disabled: props.disabled,
            readOnly: props.readOnly,
            invalid,
          }),
        )}
      >
        <CheckmarkIcon
          {...stylex.props(
            controlStyles.glyph,
            checked && !indeterminate ? controlStyles.shown : controlStyles.hidden,
          )}
        />
        <RemoveIcon
          {...stylex.props(
            controlStyles.glyph,
            indeterminate ? controlStyles.shown : controlStyles.hidden,
          )}
        />
      </span>
    </ControlInput>
  )
}

/** @internal */
export type NativeRadioProps = ControlProps & {checked?: boolean}

/**
 * A radio button of 17px, with the mark of a `@sanity/ui` v4 `Radio`.
 *
 * @internal
 */
export function NativeRadio(props: NativeRadioProps) {
  const {checked = false, ...rest} = props
  const invalid = Boolean(props.customValidity)

  return (
    <ControlInput {...rest} checked={checked} type="radio">
      <span
        aria-hidden
        {...stylex.props(
          controlStyles.radioBox,
          boxStyle({
            checked: false,
            disabled: props.disabled,
            readOnly: props.readOnly,
            invalid,
          }),
          checked && props.disabled && controlStyles.boxDisabledOff,
        )}
      >
        <span
          {...stylex.props(
            controlStyles.radioMark,
            props.disabled
              ? controlStyles.markDisabled
              : props.readOnly
                ? controlStyles.markReadOnly
                : controlStyles.markOn,
            checked ? controlStyles.shown : controlStyles.hidden,
          )}
        />
      </span>
    </ControlInput>
  )
}

/** @internal */
export type NativeSwitchProps = ControlProps & {
  checked?: boolean
  indeterminate?: boolean
}

/**
 * A switch, 25px by 17px, with the track and thumb of a `@sanity/ui` v4 `Switch`.
 *
 * @internal
 */
export function NativeSwitch(props: NativeSwitchProps) {
  const {checked = false, indeterminate = false, ...rest} = props
  const on = checked && !indeterminate

  const track = props.disabled
    ? controlStyles.trackDisabled
    : props.readOnly
      ? on
        ? controlStyles.trackReadOnlyOn
        : controlStyles.trackReadOnly
      : on
        ? controlStyles.trackOn
        : controlStyles.trackOff
  const thumb = props.disabled
    ? controlStyles.thumbDisabled
    : props.readOnly
      ? controlStyles.thumbReadOnly
      : controlStyles.thumbOff

  return (
    <ControlInput {...rest} checked={on} indeterminate={indeterminate} type="checkbox">
      <span
        aria-hidden
        data-ui="Switch__track"
        {...stylex.props(controlStyles.switchTrack, track, controlStyles.switchFocus)}
      >
        <span
          data-ui="Switch__thumb"
          {...stylex.props(
            controlStyles.switchThumb,
            thumb,
            on && controlStyles.switchThumbChecked,
            indeterminate && controlStyles.switchThumbIndeterminate,
          )}
        />
      </span>
    </ControlInput>
  )
}
