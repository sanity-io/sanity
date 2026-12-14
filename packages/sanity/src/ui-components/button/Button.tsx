/* oxlint-disable no-restricted-imports */

import {
  Button as UIButton,
  type ButtonProps as UIButtonProps,
  IconButton as UIIconButton,
  type IconButtonProps as UIIconButtonProps,
  type Responsive,
  type Space,
} from '@sanity/ui'
import {clsx} from 'clsx'
import {
  type CSSProperties,
  type ElementType,
  type HTMLProps,
  type ReactNode,
  type RefAttributes,
} from 'react'

import {type ButtonTone} from '../tones/tones'
import {Tooltip, type TooltipProps} from '../tooltip/Tooltip'
import {button, tooltipButtonWrapper} from './Button.css'

type BaseButtonProps = {
  as?: ElementType
  icon?: ElementType | ReactNode
  iconRight?: ElementType | ReactNode
  justify?: 'flex-start' | 'flex-end' | 'center' | 'space-between'
  loading?: boolean
  mode?: 'default' | 'ghost' | 'bleed'
  paddingY?: Responsive<Space>
  paddingLeft?: Responsive<Space>
  selected?: boolean
  tone?: ButtonTone
  type?: 'button' | 'submit' | 'reset'
  width?: 'fill'
  size?: 'default' | 'large'
  radius?: 'full'
}

type ButtonWithText = {
  text: string
  tooltipProps?: TooltipProps | null
  icon?: ElementType | ReactNode
}

type IconButton = {
  text?: undefined
  icon?: ElementType | ReactNode
  /**
   * When using a button with an icon, tooltipProps are required to enforce consistency in UI.
   */
  tooltipProps: TooltipProps | null
}

/** @internal */
export type ButtonProps = BaseButtonProps & (ButtonWithText | IconButton)

const LEVELS = {default: 'primary', ghost: 'secondary', bleed: 'tertiary'} as const

/** The first value of a (possibly responsive) space: the button's own padding is not responsive. */
function firstSpace(value: Responsive<Space> | undefined): Space | undefined {
  if (Array.isArray(value)) return value.find((item) => item != null) ?? undefined
  return value
}

/**
 * Customized Sanity UI <Button> with pre-defined layout options.
 *
 * `@sanity/ui` 5 only has a `neutral` and a `critical` button tone. The v4 tones and modes keep
 * their colours from the shared theme, painted by `Button.css.ts` from `data-mode` and `data-tone`.
 *
 * @internal
 */
export function Button({
  ref,
  size = 'default',
  mode = 'default',
  paddingY,
  paddingLeft,
  tone = 'default',
  tooltipProps,
  icon,
  iconRight,
  justify,
  loading,
  radius,
  selected,
  style,
  text,
  width,
  className,
  disabled,
  ...rest
}: ButtonProps &
  Omit<HTMLProps<HTMLButtonElement>, 'as' | 'size' | 'title'> &
  RefAttributes<HTMLButtonElement>) {
  const paddingYValue = firstSpace(paddingY)
  const paddingLeftValue = firstSpace(paddingLeft)

  const sharedProps = {
    'className': clsx(button, className),
    'density': size === 'default' ? 'regular' : 'loose',
    'level': LEVELS[mode],
    'tone': tone === 'critical' ? 'critical' : 'neutral',
    'data-mode': mode,
    'data-disabled': loading || disabled ? 'true' : undefined,
    'data-tone': tone === 'neutral' ? 'default' : tone,
    'data-selected': selected ? '' : undefined,
    'data-justify': justify,
    'data-radius': radius,
    'data-padding-y': paddingYValue === undefined ? undefined : '',
    'data-padding-left': paddingLeftValue === undefined ? undefined : '',
    'style': {
      ...(paddingYValue === undefined
        ? undefined
        : {'--button-padding-y': `var(--sui-space-${paddingYValue})`}),
      ...(paddingLeftValue === undefined
        ? undefined
        : {'--button-padding-left': `var(--sui-space-${paddingLeftValue})`}),
      ...style,
    } as CSSProperties,
  } as const

  const iconOnly = Boolean(icon) && !text && !iconRight && !rest.children
  const ariaLabel =
    rest['aria-label'] ??
    (typeof tooltipProps?.content === 'string' ? tooltipProps.content : undefined)

  const children = iconOnly ? (
    <UIIconButton
      {...(rest as Partial<UIIconButtonProps>)}
      {...sharedProps}
      aria-label={ariaLabel ?? ''}
      disabled={disabled}
      icon={icon as UIIconButtonProps['icon']}
      loading={loading}
      ref={ref}
    />
  ) : (
    <UIButton
      {...(rest as UIButtonProps)}
      {...sharedProps}
      disabled={disabled}
      fullWidth={width === 'fill'}
      iconEnd={iconRight}
      iconStart={icon}
      loading={loading}
      ref={ref}
      text={text}
    />
  )

  if (tooltipProps) {
    return (
      <Tooltip content={tooltipProps?.content} portal {...tooltipProps}>
        {/* This span is needed to make the tooltip work in disabled buttons */}
        <span className={tooltipButtonWrapper}>{children}</span>
      </Tooltip>
    )
  }

  return children
}
