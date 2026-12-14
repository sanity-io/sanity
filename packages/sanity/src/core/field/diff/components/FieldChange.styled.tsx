import {primitives, semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ComponentProps} from 'react'

import {sx} from '../../../../kit/sx'
import {fieldChangeMarker} from './FieldChange.stylex'

const CRITICAL = semantic['--sanity-color-solid-critical-enabled-bg']

const styles = stylex.create({
  diffBorder: {
    'position': 'relative',
    'paddingTop': primitives['--sanity-space-1'],
    'paddingRight': 0,
    'paddingBottom': primitives['--sanity-space-1'],
    'paddingLeft': primitives['--sanity-space-2'],
    '::before': {
      content: '""',
      display: 'block',
      position: 'absolute',
      top: 0,
      left: 0,
      bottom: 0,
      borderLeftStyle: 'solid',
      borderLeftWidth: {
        'default': 1,
        ':is([data-error], [data-revert-field-hover]):hover': 2,
        [stylex.when.ancestor(':is([data-revert-all-changes-hover])', fieldChangeMarker)]: 2,
      },
      borderLeftColor: {
        'default': 'var(--card-border-color)',
        ':is([data-error], [data-revert-field-hover]):hover': CRITICAL,
        [stylex.when.ancestor(':is([data-revert-all-changes-hover])', fieldChangeMarker)]: CRITICAL,
      },
    },
  },
})

export function FieldChangeContainer(props: ComponentProps<'div'>) {
  const {className, style, ...rest} = props

  return <div {...rest} {...sx(fieldChangeMarker, className, style)} />
}

export function DiffBorder(props: ComponentProps<'div'>) {
  const {className, style, ...rest} = props

  return <div {...rest} {...sx(styles.diffBorder, className, style)} />
}
