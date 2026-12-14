import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ComponentProps, type ComponentType} from 'react'

import {useFormGutterEnabled} from '../../hooks/useFormGutterEnabled'
import {mergeStyleXProps} from '../mergeStyleXProps'

const styles = stylex.create({
  root: {
    '--formGutterSize': '0px',
    '--formGutterGap': '0px',
    'boxSizing': 'border-box',
    'marginInline': 'auto',
    'paddingInline': primitives['--sanity-space-4'],
    'paddingBlockStart': primitives['--sanity-space-5'],
    'paddingBlockEnd': primitives['--sanity-space-9'],
    'maxWidth': `calc(${primitives['--sanity-container-1']} + (var(--formGutterSize) * 2) + (var(--formGutterGap) * 2))`,
  },
  gutter: {
    '--formGutterSize': primitives['--sanity-space-4'],
    '--formGutterGap': primitives['--sanity-space-3'],
  },
})

/**
 * @internal
 */
export const FormContainer: ComponentType<ComponentProps<'div'>> = (props) => {
  const {className, style, ...rest} = props
  const gutterEnabled = useFormGutterEnabled()
  const sx = stylex.props(styles.root, gutterEnabled && styles.gutter)

  return (
    <div
      {...rest}
      {...mergeStyleXProps(sx, {className, style})}
      data-gutter={gutterEnabled ? 'true' : undefined}
    />
  )
}
