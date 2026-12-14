import {
  type CSSProperties,
  type ElementType,
  type HTMLProps,
  type ReactNode,
  type RefAttributes,
} from 'react'

import {Button, type ButtonProps} from '../../ui-components/button/Button'
import {dotColorVar, statusButton, statusDot} from './StatusButton.css'

/**
 * @hidden
 * @beta
 */
export type StatusButtonProps = ButtonProps & {
  ['aria-label']: HTMLProps<HTMLButtonElement>['aria-label']
  forwardedAs?: string
  disabled?: boolean | {reason: ReactNode}
  mode?: ButtonProps['mode']
  iconRight?: undefined
}

/**
 * @hidden
 * @beta
 */
export function StatusButton(
  props: StatusButtonProps &
    Omit<HTMLProps<HTMLButtonElement>, 'disabled' | 'ref' | 'size' | 'title'> &
    RefAttributes<HTMLButtonElement>,
) {
  const {
    ref,
    'disabled': disabledProp,
    'aria-label': label,
    forwardedAs,
    mode = 'bleed',
    tone,
    // `text` and `icon` stay in `restProps` so the ButtonWithText | IconButton
    // union stays correlated when spread onto the button.
    ...restProps
  } = props

  const disabled = Boolean(disabledProp)

  return (
    <span
      className={statusButton}
      style={
        tone ? ({[dotColorVar]: `var(--card-badge-${tone}-dot-color)`} as CSSProperties) : undefined
      }
    >
      <Button
        data-ui="StatusButton"
        {...restProps}
        {...(forwardedAs ? {as: forwardedAs as ElementType} : undefined)}
        aria-label={label}
        disabled={disabled}
        mode={mode}
        ref={ref}
      />
      {tone && <span aria-hidden="true" className={statusDot} />}
    </span>
  )
}
