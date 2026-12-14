import {type ComponentProps, type ElementType, type ReactNode} from 'react'
import {
  Button as UIButton,
  type ButtonProps as UIButtonProps,
  IconButton,
  type IconButtonProps,
} from '@sanity/ui'

type ButtonMode = 'default' | 'ghost' | 'bleed'
type ButtonTone = 'default' | 'primary' | 'positive' | 'caution' | 'critical' | 'suggest'

const LEVELS = {default: 'primary', ghost: 'secondary', bleed: 'tertiary'} as const

export type ButtonProps = Omit<ComponentProps<'button'>, 'children'> & {
  as?: 'a' | 'button'
  href?: string
  children?: ReactNode
  icon?: ElementType | ReactNode
  iconRight?: ElementType | ReactNode
  loading?: boolean
  mode?: ButtonMode
  /** Marks a toggle that is on, for assistive technology and in its look */
  selected?: boolean
  text?: string
  /**
   * `@sanity/ui` 5 buttons are `neutral` or `critical`: the other tones are only a primary button
   * (`primary`) or neutral (the rest)
   */
  tone?: ButtonTone
  width?: 'fill'
}

/**
 * A button that takes the `mode` and `tone` the dev studio's call sites were written with, on
 * `@sanity/ui` 5's `level` and `tone`. Without text or children, the `icon` makes an icon button,
 * which needs an `aria-label`.
 */
export function Button(props: ButtonProps) {
  const {
    children,
    icon,
    iconRight,
    mode = 'default',
    selected,
    text,
    tone = 'default',
    width,
    ...rest
  } = props
  const level = LEVELS[mode]
  const uiTone = tone === 'critical' ? 'critical' : 'neutral'

  if (icon && !text && !iconRight && !children) {
    return (
      <IconButton
        {...(rest as Omit<IconButtonProps, 'icon' | 'level' | 'tone'>)}
        aria-label={rest['aria-label'] ?? rest.title ?? ''}
        icon={icon as IconButtonProps['icon']}
        level={level}
        tone={uiTone}
      />
    )
  }

  return (
    <UIButton
      {...(rest as UIButtonProps)}
      fullWidth={width === 'fill'}
      iconEnd={iconRight}
      iconStart={icon}
      level={level}
      pressed={selected}
      text={text}
      tone={uiTone}
    >
      {children}
    </UIButton>
  )
}
