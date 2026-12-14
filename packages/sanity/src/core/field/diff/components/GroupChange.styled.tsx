import {primitives, semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ComponentProps} from 'react'

import {sx} from '../../../../kit/sx'

const CRITICAL = semantic['--sanity-color-solid-critical-enabled-bg']

const styles = stylex.create({
  changeListWrapper: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr)',
  },
  groupChangeContainer: {
    'position': 'relative',
    'paddingBlock': primitives['--sanity-space-1'],
    'paddingInline': primitives['--sanity-space-2'],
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
        ':is([data-error], [data-revert-group-hover]):hover': 2,
        ':is([data-revert-all-groups-hover])': 2,
      },
      borderLeftColor: {
        'default': 'var(--card-border-color)',
        ':is([data-error], [data-revert-group-hover]):hover': CRITICAL,
        ':is([data-revert-all-groups-hover])': CRITICAL,
      },
    },
  },
})

export function ChangeListWrapper(props: ComponentProps<'div'>) {
  const {className, style, ...rest} = props

  return <div {...rest} {...sx(styles.changeListWrapper, className, style)} />
}

export function GroupChangeContainer(props: ComponentProps<'div'>) {
  const {className, style, ...rest} = props

  return <div {...rest} {...sx(styles.groupChangeContainer, className, style)} />
}
