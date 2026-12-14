import * as stylex from '@stylexjs/stylex'
import {type HTMLProps, type ReactNode, useMemo, type RefAttributes} from 'react'

import {Button, type ButtonProps} from '../../ui-components/button/Button'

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

const styles = stylex.create({
  button: {
    position: 'relative',
  },
  // The button renders its children after its icon: the dot sits in the corner instead
  dot: {
    borderRadius: 3,
    boxShadow: '0 0 0 1px var(--card-bg-color)',
    height: 4,
    position: 'absolute',
    right: 6,
    top: 6,
    width: 4,
  },
})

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
    xstyle,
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
      aria-label={label}
      disabled={disabled}
      mode={mode}
      ref={ref}
      xstyle={[styles.button, xstyle]}
    >
      {tone && <div {...stylex.props(styles.dot)} style={dotStyle} />}
    </Button>
  )
}
