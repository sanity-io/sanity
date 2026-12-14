import * as stylex from '@stylexjs/stylex'
import {type HTMLProps, type ReactNode, useMemo, type RefAttributes} from 'react'

import {themeTone} from '../../ui-components/_shared/tones'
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
  root: {
    display: 'inline-flex',
    flexShrink: 0,
    position: 'relative',
  },
  dot: {
    borderRadius: 3,
    boxShadow: '0 0 0 1px var(--card-bg-color)',
    height: 4,
    pointerEvents: 'none',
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
    // A button with an `href` renders as an anchor by itself
    'forwardedAs': _forwardedAs,
    // `text` and `icon` stay in `restProps` so the ButtonWithText | IconButton
    // union stays correlated when spread onto the styled component.
    ...restProps
  } = props

  const dotStyle = useMemo(
    () =>
      tone ? {backgroundColor: `var(--sanity-color-badge-${themeTone(tone)}-dot)`} : undefined,
    [tone],
  )
  const disabled = Boolean(disabledProp)

  return (
    <span {...stylex.props(styles.root)}>
      <Button
        data-ui="StatusButton"
        {...restProps}
        aria-label={label}
        disabled={disabled}
        mode={mode}
        ref={ref}
      />
      {tone && <span {...stylex.props(styles.dot)} style={dotStyle} />}
    </span>
  )
}
