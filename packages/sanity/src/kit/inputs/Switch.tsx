import {primitives, semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {Switch as UiSwitch, SwitchThumb} from '@ui-sdk/react/switch'
import {
  type ChangeEvent,
  type ComponentProps,
  type ComponentPropsWithRef,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'

import {emitChange, hiddenInputOf, mergeRefs, stateStyles} from '../interactive/helpers'
import {shared} from '../interactive/styles'

const styles = stylex.create({
  root: {
    alignItems: 'center',
    appearance: 'none',
    backgroundColor: semantic['--sanity-color-selectable-default-enabled-bg'],
    borderColor: semantic['--sanity-color-selectable-default-enabled-border'],
    borderRadius: primitives['--sanity-radius-6'],
    borderStyle: 'solid',
    borderWidth: primitives['--sanity-size-border-width'],
    boxSizing: 'border-box',
    cursor: 'default',
    display: 'inline-flex',
    flexShrink: 0,
    height: primitives['--sanity-size-switch-height'],
    margin: 0,
    padding: 0,
    position: 'relative',
    width: primitives['--sanity-size-switch-width'],
  },
  hover: {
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
  disabled: {
    backgroundColor: semantic['--sanity-color-selectable-default-disabled-bg'],
    borderColor: semantic['--sanity-color-selectable-default-disabled-border'],
  },
  thumb: {
    backgroundColor: semantic['--sanity-color-selectable-default-enabled-icon'],
    borderRadius: primitives['--sanity-radius-6'],
    display: 'block',
    height: `calc(${primitives['--sanity-size-switch-height']} - 6px)`,
    insetBlockStart: 1,
    insetInlineStart: 1,
    position: 'absolute',
    transform: 'translateX(0)',
    transitionDuration: primitives['--sanity-motion-duration-base'],
    transitionProperty: 'transform, background-color',
    transitionTimingFunction: primitives['--sanity-motion-easing-default'],
    width: `calc(${primitives['--sanity-size-switch-height']} - 6px)`,
  },
  thumbChecked: {
    backgroundColor: semantic['--sanity-color-selectable-default-selected-fg'],
    transform: `translateX(calc(${primitives['--sanity-size-switch-width']} - ${primitives['--sanity-size-switch-height']}))`,
  },
  thumbIndeterminate: {
    transform: `translateX(calc((${primitives['--sanity-size-switch-width']} - ${primitives['--sanity-size-switch-height']}) / 2))`,
  },
  thumbDisabled: {
    backgroundColor: semantic['--sanity-color-selectable-default-disabled-fg'],
  },
})

/** @public */
export interface SwitchProps extends Omit<
  ComponentPropsWithRef<'button'>,
  'as' | 'type' | 'onChange' | 'value'
> {
  /** StyleX styles from the caller, applied last. */
  xstyle?: stylex.StyleXStyles
  checked?: boolean
  defaultChecked?: boolean
  indeterminate?: boolean
  name?: string
  value?: string
  /** As in v4, a read-only control is disabled and marked with `data-read-only`. */
  readOnly?: boolean
  required?: boolean
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void
}

/**
 * Same props as v4's `Switch`, on the UI SDK `Switch`. `ref` is the button, and `onChange` gets a
 * `ChangeEvent` whose `currentTarget` is the hidden native input holding the new `checked`.
 * `indeterminate` parks the thumb in the middle of the track, and `checked` is still the prop.
 * @internal
 */
export function Switch(props: SwitchProps) {
  const {
    checked: checkedProp,
    className,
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
  const buttonRef = useRef<HTMLButtonElement | null>(null)
  const [uncontrolled, setUncontrolled] = useState(defaultChecked ?? false)
  const checked = checkedProp ?? uncontrolled
  const mergedRef = useMemo(() => mergeRefs(ref, buttonRef), [ref])

  useEffect(() => {
    const input = hiddenInputOf(buttonRef.current)
    if (!input) return
    input.checked = checked
    input.indeterminate = Boolean(indeterminate)
  })

  const handleCheckedChange: NonNullable<ComponentProps<typeof UiSwitch>['onCheckedChange']> = (
    _next,
    details,
  ) => {
    if (details.reason !== 'press') {
      if (checkedProp === undefined) setUncontrolled(defaultChecked ?? false)
      return
    }
    const next = !checked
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

  const rootStyles = stateStyles<{checked: boolean; disabled: boolean}>(
    (state) => [
      styles.root,
      shared.focusRing,
      !state.disabled && styles.hover,
      state.checked && !indeterminate && styles.checked,
      state.disabled && styles.disabled,
      xstyle,
    ],
    className,
    style,
  )
  const thumbStyles = stateStyles<{checked: boolean; disabled: boolean}>((state) => [
    styles.thumb,
    state.checked && !indeterminate && styles.thumbChecked,
    indeterminate && styles.thumbIndeterminate,
    state.disabled && styles.thumbDisabled,
  ])

  return (
    <UiSwitch
      data-ui="Switch"
      {...rest}
      data-read-only={readOnly ? '' : undefined}
      disabled={disabled || readOnly}
      {...rootStyles}
      checked={checked}
      data-indeterminate={indeterminate ? '' : undefined}
      onCheckedChange={handleCheckedChange}
      ref={mergedRef}
    >
      <SwitchThumb {...thumbStyles} />
    </UiSwitch>
  )
}
