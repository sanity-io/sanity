import {type ComponentProps, type ElementType, type ReactNode} from 'react'
import {Button} from '@sanity/ui'

import {cx} from '../util/cx'
import * as styles from './VisionButton.module.css'

type ButtonProps = ComponentProps<typeof Button>

/** The mode of the studio's button: `default` is solid, `ghost` outlined, `bleed` borderless */
export type VisionButtonMode = 'default' | 'ghost' | 'bleed'

/** The tones of the studio's button, which `@sanity/ui` 5 cuts down to `neutral` and `critical` */
export type VisionButtonTone = 'default' | 'primary' | 'caution' | 'critical' | 'positive'

const LEVELS = {default: 'primary', ghost: 'secondary', bleed: 'tertiary'} as const

export type VisionButtonProps = Omit<ButtonProps, 'iconEnd' | 'iconStart' | 'level' | 'tone'> & {
  icon?: ElementType | ReactNode
  iconRight?: ElementType | ReactNode
  /** How the content sits in a button wider than it */
  justify?: 'flex-start' | 'space-between'
  mode?: VisionButtonMode
  /** Paints the button as the chosen one of a set, like a tab that is open */
  selected?: boolean
  tone?: VisionButtonTone
  /** `fill` stretches the button to the width of its container */
  width?: 'fill'
}

/**
 * `@sanity/ui` 5's `Button` with the modes and tones of the studio's button, painted from the
 * shared theme's tokens by `VisionButton.module.css`.
 */
export function VisionButton(props: VisionButtonProps) {
  const {
    className,
    icon,
    iconRight,
    justify,
    mode = 'default',
    selected,
    tone = 'default',
    width,
    ...rest
  } = props
  return (
    <Button
      {...rest}
      className={cx(styles.button, className)}
      data-justify={justify}
      data-mode={mode}
      data-selected={selected ? '' : undefined}
      data-tone={tone}
      fullWidth={width === 'fill'}
      iconEnd={iconRight}
      iconStart={icon}
      level={LEVELS[mode]}
      tone={tone === 'critical' ? 'critical' : 'neutral'}
    />
  )
}
