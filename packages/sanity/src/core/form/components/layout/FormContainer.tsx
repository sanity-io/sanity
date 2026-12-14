import {primitives} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ComponentProps, type ComponentType} from 'react'

import {sx} from '../../../../kit/sx'
import {useFormGutterEnabled} from '../../hooks/useFormGutterEnabled'
import {formGutterStyles} from './formGutter.styles'

const styles = stylex.create({
  root: {
    boxSizing: 'border-box',
    marginInline: 'auto',
    paddingInline: primitives['--sanity-space-4'],
    paddingBlockStart: primitives['--sanity-space-5'],
    paddingBlockEnd: primitives['--sanity-space-9'],
    maxWidth: `calc(${primitives['--sanity-container-1']} + (var(--formGutterSize) * 2) + (var(--formGutterGap) * 2))`,
  },
})

/**
 * @internal
 */
export const FormContainer: ComponentType<ComponentProps<'div'>> = ({
  className,
  style,
  ...props
}) => {
  const gutterEnabled = useFormGutterEnabled()
  return (
    <div
      {...props}
      {...sx([formGutterStyles.vars, styles.root], className, style)}
      data-gutter={gutterEnabled ? 'true' : undefined}
    />
  )
}
