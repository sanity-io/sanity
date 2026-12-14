import {primitives, semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ComponentProps} from 'react'

import {Box, type BoxProps, Card, type CardProps} from '../../../../../kit'
import {sx} from '../../../../../kit/sx'

const PLAIN = ':not([data-focused]):not([data-selected]):not([data-warning]):not([data-invalid])'
const INVALID = ':is([data-invalid])'
const WARNING = ':is([data-warning]):not([data-invalid])'
const MARKERS = ':is([data-markers]):not([data-warning]):not([data-invalid])'

const rootStyles = stylex.create({
  root: {
    '--inline-object-border': {
      'default': 'var(--card-border-color)',
      ':is([data-invalid])': semantic['--sanity-color-input-invalid-enabled-border'],
      '@media (hover: hover)': {
        default: null,
        [`:hover${PLAIN}`]: semantic['--sanity-color-input-default-hovered-border'],
        [`:hover${WARNING}`]: semantic['--sanity-color-ghost-caution-hovered-border'],
        [`:hover${INVALID}`]: semantic['--sanity-color-input-invalid-hovered-border'],
      },
    },
    'lineHeight': 0,
    'borderRadius': primitives['--sanity-radius-2'],
    'padding': 2,
    'boxShadow': {
      'default': 'inset 0 0 0 1px var(--inline-object-border)',
      ':is([data-focused])': `inset 0 0 0 1px ${semantic['--sanity-color-selectable-primary-selected-border']}`,
    },
    'height': 'calc(1em - 1px)',
    'cursor': 'default',
    'display': {'default': 'inline-flex', ':where([hidden])': 'none'},
    'alignItems': 'center',
    'verticalAlign': 'text-bottom',
    'marginInline': 2,
    'color': {
      'default': 'var(--card-fg-color)',
      ':is([data-focused])': semantic['--sanity-color-selectable-primary-pressed-fg'],
    },
    'backgroundColor': {
      'default': 'var(--card-bg-color)',
      ':is([data-selected])': semantic['--sanity-color-selectable-primary-pressed-bg'],
      [`${INVALID}:not([data-selected])`]: semantic['--sanity-color-input-invalid-enabled-bg'],
      [`${WARNING}:not([data-selected])`]: semantic['--sanity-color-ghost-caution-hovered-bg'],
      [`${MARKERS}:not([data-selected])`]: `light-dark(${primitives['--sanity-palette-purple-50']}, ${primitives['--sanity-palette-purple-950']})`,
    },
  },
  previewSpan: {
    display: 'block',
    maxWidth: 'calc(5em + 80px)',
    position: 'relative',
  },
  tooltipBox: {
    maxWidth: 250,
  },
})

export function Root(props: CardProps<'span'>) {
  return <Card {...props} xstyle={[rootStyles.root, props.xstyle]} />
}

export function PreviewSpan(props: ComponentProps<'span'>) {
  const {className, style, ...rest} = props
  return <span {...rest} {...sx([rootStyles.previewSpan], className, style)} />
}

export function TooltipBox(props: BoxProps) {
  return <Box {...props} xstyle={[rootStyles.tooltipBox, props.xstyle]} />
}
