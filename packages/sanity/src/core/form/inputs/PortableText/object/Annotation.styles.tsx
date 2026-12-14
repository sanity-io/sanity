import {semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ComponentProps} from 'react'

import {Box, type BoxProps} from '../../../../../kit'
import {sx} from '../../../../../kit/sx'

type AnnotationTone = 'default' | 'primary' | 'caution' | 'critical'

const WARNING = ':is([data-warning]):not([data-error])'
const ERROR = ':is([data-error])'

const styles = stylex.create({
  root: {
    textDecoration: 'none',
    display: 'inline',
    borderBottomWidth: 1,
    borderBottomStyle: {'default': 'dashed', ':is([data-link])': 'solid'},
  },
  default: {
    backgroundColor: {
      default: semantic['--sanity-color-selectable-default-enabled-bg'],
      [WARNING]: semantic['--sanity-color-ghost-caution-hovered-bg'],
      [ERROR]: semantic['--sanity-color-ghost-critical-hovered-bg'],
    },
    borderBottomColor: semantic['--sanity-color-selectable-default-enabled-fg'],
    color: semantic['--sanity-color-selectable-default-enabled-fg'],
  },
  primary: {
    backgroundColor: {
      default: semantic['--sanity-color-selectable-primary-enabled-bg'],
      [WARNING]: semantic['--sanity-color-ghost-caution-hovered-bg'],
      [ERROR]: semantic['--sanity-color-ghost-critical-hovered-bg'],
    },
    borderBottomColor: semantic['--sanity-color-selectable-primary-enabled-fg'],
    color: semantic['--sanity-color-selectable-primary-enabled-fg'],
  },
  caution: {
    backgroundColor: {
      default: semantic['--sanity-color-selectable-caution-enabled-bg'],
      [WARNING]: semantic['--sanity-color-ghost-caution-hovered-bg'],
      [ERROR]: semantic['--sanity-color-ghost-critical-hovered-bg'],
    },
    borderBottomColor: semantic['--sanity-color-selectable-caution-enabled-fg'],
    color: semantic['--sanity-color-selectable-caution-enabled-fg'],
  },
  critical: {
    backgroundColor: {
      default: semantic['--sanity-color-selectable-critical-enabled-bg'],
      [WARNING]: semantic['--sanity-color-ghost-caution-hovered-bg'],
      [ERROR]: semantic['--sanity-color-ghost-critical-hovered-bg'],
    },
    borderBottomColor: semantic['--sanity-color-selectable-critical-enabled-fg'],
    color: semantic['--sanity-color-selectable-critical-enabled-fg'],
  },
  tooltipBox: {
    maxWidth: 250,
  },
})

export function Root(props: ComponentProps<'span'> & {toneKey?: AnnotationTone}) {
  const {toneKey = 'default', className, style, ...rest} = props
  return <span {...rest} {...sx([styles.root, styles[toneKey]], className, style)} />
}

export function TooltipBox(props: BoxProps<'span'>) {
  return <Box as="span" {...props} xstyle={[styles.tooltipBox, props.xstyle]} />
}
