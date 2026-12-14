import * as stylex from '@stylexjs/stylex'
import {type ElementType, type HTMLProps, type RefAttributes} from 'react'

import {
  Button as KitButton,
  type ButtonOwnProps,
  type ButtonProps as KitButtonProps,
} from '../../kit'
import {Tooltip, type TooltipProps} from '../tooltip/Tooltip'

const styles = stylex.create({
  tooltipButtonWrapper: {
    display: 'inline-flex',
  },
})

type BaseButtonProps = Pick<
  ButtonOwnProps,
  | 'icon'
  | 'iconRight'
  | 'justify'
  | 'loading'
  | 'mode'
  | 'paddingY'
  | 'paddingLeft'
  | 'selected'
  | 'tone'
  | 'type'
  | 'width'
  | 'xstyle'
> & {
  as?: ElementType
  size?: 'default' | 'large'
  radius?: 'full'
}

type ButtonWithText = {
  text: string
  tooltipProps?: TooltipProps | null
  icon?: ButtonOwnProps['icon']
}

type IconButton = {
  text?: undefined
  icon?: ButtonOwnProps['icon']
  /**
   * When using a button with an icon, tooltipProps are required to enforce consistency in UI.
   */
  tooltipProps: TooltipProps | null
}

/** @internal */
export type ButtonProps = BaseButtonProps & (ButtonWithText | IconButton)

const LARGE_BUTTON_PROPS = {
  gap: 3,
  padding: 3,
}
const DEFAULT_BUTTON_PROPS = {
  gap: 2,
  padding: 2,
}

/**
 * Customized Studio kit <Button> with pre-defined layout options.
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
  ...rest
}: ButtonProps &
  Omit<HTMLProps<HTMLButtonElement>, 'as' | 'size' | 'title'> &
  RefAttributes<HTMLButtonElement>) {
  const sizeProps = size === 'default' ? DEFAULT_BUTTON_PROPS : LARGE_BUTTON_PROPS

  const children = (
    <KitButton
      {...(rest as KitButtonProps)}
      {...sizeProps}
      paddingY={paddingY}
      paddingLeft={paddingLeft}
      ref={ref}
      mode={mode}
      tone={tone}
    />
  )

  if (tooltipProps) {
    return (
      <Tooltip content={tooltipProps?.content} {...tooltipProps}>
        {/* This span is needed to make the tooltip work in disabled buttons */}
        <span {...stylex.props(styles.tooltipButtonWrapper)}>{children}</span>
      </Tooltip>
    )
  }

  return children
}
