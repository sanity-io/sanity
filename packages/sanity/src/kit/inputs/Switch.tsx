import {primitives, semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {Switch as UiSwitch, SwitchThumb} from '@ui-sdk/react/switch'
import {type ChangeEvent, type ComponentProps, type ComponentPropsWithRef} from 'react'

import {createChangeEvent, stateStyles} from '../interactive/helpers'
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
      'default': null,
      ':hover': semantic['--sanity-color-selectable-default-hovered-border'],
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
  readOnly?: boolean
  required?: boolean
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void
}

/**
 * Same props as v4's `Switch`, on the UI SDK `Switch`. `ref` is the button, and `onChange` gets a
 * `ChangeEvent`-shaped object whose `currentTarget` has the new `checked`, `name` and `value`.
 */
export function Switch(props: SwitchProps) {
  const {
    checked,
    className,
    defaultChecked,
    indeterminate: _indeterminate,
    onChange,
    style,
    xstyle,
    ...rest
  } = props

  const handleCheckedChange: NonNullable<ComponentProps<typeof UiSwitch>['onCheckedChange']> = (
    nextChecked,
    details,
  ) => {
    onChange?.(
      createChangeEvent(
        {checked: nextChecked, name: props.name, type: 'checkbox', value: props.value ?? 'on'},
        details.event,
      ),
    )
  }

  const rootStyles = stateStyles<{checked: boolean; disabled: boolean}>(
    (state) => [
      styles.root,
      shared.focusRing,
      !state.disabled && styles.hover,
      state.checked && styles.checked,
      state.disabled && styles.disabled,
      xstyle,
    ],
    className,
    style,
  )
  const thumbStyles = stateStyles<{checked: boolean; disabled: boolean}>((state) => [
    styles.thumb,
    state.checked && styles.thumbChecked,
    state.disabled && styles.thumbDisabled,
  ])

  return (
    <UiSwitch
      {...rest}
      {...rootStyles}
      checked={checked}
      data-ui="Switch"
      defaultChecked={defaultChecked}
      onCheckedChange={handleCheckedChange}
    >
      <SwitchThumb {...thumbStyles} />
    </UiSwitch>
  )
}
