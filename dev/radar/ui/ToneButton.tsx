import {Icon} from '@astryxdesign/core/Icon'
import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ComponentType, type MouseEventHandler, type SVGProps} from 'react'

import {type Tone} from './tones'

type ButtonTone = Exclude<Tone, 'transparent'>

const styles = stylex.create({
  root: {
    alignItems: 'center',
    appearance: 'none',
    borderColor: 'transparent',
    borderRadius: primitives['--sanity-radius-2'],
    borderStyle: 'solid',
    borderWidth: 1,
    cursor: 'pointer',
    display: 'inline-flex',
    fontFamily: 'inherit',
    fontSize: primitives['--sanity-font-label-0-font-size'],
    gap: primitives['--sanity-space-2'],
    lineHeight: primitives['--sanity-font-label-0-line-height'],
    padding: primitives['--sanity-space-2'],
  },
  disabled: {cursor: 'default', opacity: 0.5},
  pill: {borderRadius: 999},
  default: {
    backgroundColor: {
      'default': semantic['--sanity-color-bleed-default-enabled-bg'],
      ':hover': semantic['--sanity-color-bleed-default-hovered-bg'],
    },
    color: semantic['--sanity-color-bleed-default-enabled-fg'],
  },
  primary: {
    backgroundColor: {
      'default': semantic['--sanity-color-bleed-primary-enabled-bg'],
      ':hover': semantic['--sanity-color-bleed-primary-hovered-bg'],
    },
    color: semantic['--sanity-color-bleed-primary-enabled-fg'],
  },
  positive: {
    backgroundColor: {
      'default': semantic['--sanity-color-bleed-positive-enabled-bg'],
      ':hover': semantic['--sanity-color-bleed-positive-hovered-bg'],
    },
    color: semantic['--sanity-color-bleed-positive-enabled-fg'],
  },
  caution: {
    backgroundColor: {
      'default': semantic['--sanity-color-bleed-caution-enabled-bg'],
      ':hover': semantic['--sanity-color-bleed-caution-hovered-bg'],
    },
    color: semantic['--sanity-color-bleed-caution-enabled-fg'],
  },
  critical: {
    backgroundColor: {
      'default': semantic['--sanity-color-bleed-critical-enabled-bg'],
      ':hover': semantic['--sanity-color-bleed-critical-hovered-bg'],
    },
    color: semantic['--sanity-color-bleed-critical-enabled-fg'],
  },
})

/**
 * A text button with an optional icon whose label and icon take the colour of a tone. Astryx's
 * `Button` has no per-tone colours, and the dashboard colours its regression counts and filter
 * toggles by severity.
 */
export function ToneButton(props: {
  'tone'?: ButtonTone
  /** Round the button into a pill. */
  'pill'?: boolean
  'icon'?: ComponentType<SVGProps<SVGSVGElement>>
  'children': string
  'aria-label'?: string
  'aria-controls'?: string
  'aria-expanded'?: boolean
  'data-testid'?: string
  'aria-pressed'?: boolean
  'disabled'?: boolean
  'onClick'?: MouseEventHandler<HTMLButtonElement>
}) {
  const {tone = 'default', icon, children, disabled, pill, ...rest} = props
  return (
    <button
      type="button"
      {...rest}
      disabled={disabled}
      {...stylex.props(styles.root, styles[tone], pill && styles.pill, disabled && styles.disabled)}
    >
      {icon ? <Icon icon={icon} size="sm" /> : null}
      {children}
    </button>
  )
}
