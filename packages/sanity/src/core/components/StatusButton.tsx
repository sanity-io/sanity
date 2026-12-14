import {clsx} from 'clsx'
import {type HTMLProps, type ReactNode, useMemo, type RefAttributes} from 'react'

import {Button, type ButtonProps} from '../../ui-components/button/Button'
import {dot, statusButton} from './StatusButton.css'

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

/** `forwardedAs` is typed as a string, and a string names an intrinsic element when it is set */
function isElementName(value: string | undefined): value is keyof React.JSX.IntrinsicElements {
  return typeof value === 'string' && value !== ''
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
    mode = 'bleed',
    tone,
    className,
    forwardedAs,
    // `text` and `icon` stay in `restProps` so the ButtonWithText | IconButton
    // union stays correlated when spread onto the button.
    ...restProps
  } = props

  const dotStyle = useMemo(() => ({backgroundColor: `var(--card-badge-${tone}-dot-color)`}), [tone])
  const disabled = Boolean(disabledProp)

  return (
    <Button
      data-ui="StatusButton"
      {...restProps}
      {...(isElementName(forwardedAs) ? {as: forwardedAs} : {})}
      className={clsx(statusButton, className)}
      aria-label={label}
      disabled={disabled}
      mode={mode}
      ref={ref}
    >
      {tone && <div className={dot} style={dotStyle} />}
    </Button>
  )
}
