import {primitives, semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {Checkbox as UiCheckbox, CheckboxIndicator} from '@ui-sdk/react/checkbox'
import {
  type ChangeEvent,
  type ComponentProps,
  type ComponentPropsWithRef,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'

import {
  emitChange,
  hiddenInputOf,
  mergeRefs,
  stateStyles,
  useCustomValidity,
} from '../interactive/helpers'
import {shared} from '../interactive/styles'

const INDETERMINATE = 'indeterminate'

const styles = stylex.create({
  root: {
    alignItems: 'center',
    appearance: 'none',
    backgroundColor: semantic['--sanity-color-selectable-default-enabled-bg'],
    borderColor: semantic['--sanity-color-selectable-default-enabled-border'],
    borderRadius: primitives['--sanity-radius-2'],
    borderStyle: 'solid',
    borderWidth: primitives['--sanity-size-border-width'],
    boxSizing: 'border-box',
    color: semantic['--sanity-color-selectable-default-selected-fg'],
    cursor: 'default',
    display: 'inline-flex',
    flexShrink: 0,
    height: primitives['--sanity-size-checkbox'],
    justifyContent: 'center',
    margin: 0,
    padding: 0,
    width: primitives['--sanity-size-checkbox'],
  },
  hover: {
    backgroundColor: {
      'default': semantic['--sanity-color-selectable-default-enabled-bg'],
      ':hover': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-default-hovered-bg'],
      },
    },
    borderColor: {
      'default': semantic['--sanity-color-selectable-default-enabled-border'],
      ':hover': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-default-hovered-border'],
      },
    },
  },
  checked: {
    backgroundColor: semantic['--sanity-color-selectable-default-selected-bg'],
    borderColor: semantic['--sanity-color-selectable-default-selected-border'],
  },
  invalid: {
    backgroundColor: semantic['--sanity-color-input-invalid-enabled-bg'],
    borderColor: semantic['--sanity-color-input-invalid-enabled-border'],
  },
  disabled: {
    backgroundColor: semantic['--sanity-color-selectable-default-disabled-bg'],
    borderColor: semantic['--sanity-color-selectable-default-disabled-border'],
    color: semantic['--sanity-color-selectable-default-disabled-fg'],
  },
  indicator: {
    display: 'flex',
    height: '100%',
    width: '100%',
  },
})

/** @public */
export interface CheckboxProps extends Omit<
  ComponentPropsWithRef<'button'>,
  'as' | 'type' | 'onChange' | 'value'
> {
  /** StyleX styles from the caller, applied last. */
  xstyle?: stylex.StyleXStyles
  checked?: boolean
  defaultChecked?: boolean
  indeterminate?: boolean
  customValidity?: string
  name?: string
  value?: string
  /** As in v4, a read-only control is disabled and marked with `data-read-only`. */
  readOnly?: boolean
  required?: boolean
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void
}

function CheckIcon() {
  return (
    <svg aria-hidden="true" height="100%" viewBox="0 0 17 17" width="100%">
      <path
        d="M4.5 8.75L7.25 11.5L12.5 5.5"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      />
    </svg>
  )
}

function IndeterminateIcon() {
  return (
    <svg aria-hidden="true" height="100%" viewBox="0 0 17 17" width="100%">
      <path
        d="M4.5 8.5H12.5"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.5"
      />
    </svg>
  )
}

/**
 * Same props as v4's `Checkbox`, on the UI SDK `Checkbox`. It renders a button with a hidden native
 * input beside it, so `ref` is the button. `onChange` gets a `ChangeEvent` whose `currentTarget` is
 * that hidden input holding the new `checked`, with its `name` and `value`.
 *
 * `checked` is always the prop (or the state of an uncontrolled checkbox), whatever `indeterminate`
 * is: a mixed checkbox looks mixed, and a click emits the toggled value of `checked`. It stays mixed
 * until the caller clears `indeterminate`, as in v4.
 */
export function Checkbox(props: CheckboxProps) {
  const {
    checked: checkedProp,
    className,
    customValidity,
    defaultChecked,
    indeterminate,
    onChange,
    ref,
    disabled,
    readOnly,
    style,
    xstyle,
    ...rest
  } = props
  const invalid = Boolean(customValidity)
  const buttonRef = useRef<HTMLButtonElement | null>(null)
  const [uncontrolled, setUncontrolled] = useState(defaultChecked ?? false)
  const checked = checkedProp ?? uncontrolled

  const mergedRef = useMemo(() => mergeRefs(ref, buttonRef), [ref])

  useCustomValidity(() => hiddenInputOf(buttonRef.current), customValidity)
  useEffect(() => {
    const input = hiddenInputOf(buttonRef.current)
    if (!input) return
    input.checked = checked
    input.indeterminate = Boolean(indeterminate)
  })

  const handleCheckedChange: NonNullable<ComponentProps<typeof UiCheckbox>['onCheckedChange']> = (
    _next,
    details,
  ) => {
    const next = !checked
    if (details.reason !== 'press') {
      if (checkedProp === undefined) setUncontrolled(defaultChecked ?? false)
      return
    }
    if (checkedProp === undefined) setUncontrolled(next)
    const input = hiddenInputOf(buttonRef.current)
    if (!input) return
    emitChange(
      input,
      {checked: next, indeterminate: Boolean(indeterminate)},
      details.event,
      onChange,
    )
  }

  const stateful = stateStyles<{checked: boolean; indeterminate: boolean; disabled: boolean}>(
    (state) => [
      styles.root,
      shared.focusRing,
      !state.disabled && styles.hover,
      (state.checked || state.indeterminate) && styles.checked,
      invalid && styles.invalid,
      state.disabled && styles.disabled,
      xstyle,
    ],
    className,
    style,
  )

  return (
    <UiCheckbox
      data-ui="Checkbox"
      {...rest}
      data-read-only={readOnly ? '' : undefined}
      disabled={disabled || readOnly}
      {...stateful}
      aria-invalid={invalid || undefined}
      checked={indeterminate ? INDETERMINATE : checked}
      onCheckedChange={handleCheckedChange}
      ref={mergedRef}
    >
      <CheckboxIndicator {...stateStyles(() => styles.indicator)}>
        {indeterminate ? <IndeterminateIcon /> : <CheckIcon />}
      </CheckboxIndicator>
    </UiCheckbox>
  )
}
