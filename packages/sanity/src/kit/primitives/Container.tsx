import {primitives} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ElementType} from 'react'

import {type GapProps, type LayoutProps} from './layout'
import {channels} from './layout.styles'
import {layoutElement} from './layoutElement'
import {addChannel, type Channel, type Responsive, type StyleXArg} from './responsive'
import {primitiveTokens} from './tokens'
import {type KitOwnProps, type KitProps} from './types'

const styles = stylex.create({
  container: {width: '100%'},
  w0: {maxWidth: primitives['--sanity-container-0']},
  w1: {maxWidth: primitives['--sanity-container-1']},
  w2: {maxWidth: primitives['--sanity-container-2']},
  w3: {maxWidth: primitives['--sanity-container-3']},
  w4: {maxWidth: primitives['--sanity-container-4']},
  w5: {maxWidth: primitives['--sanity-container-5']},
  none: {maxWidth: 'none'},
})

const containerChannel: Channel = {
  styles: {
    '0': styles.w0,
    '1': styles.w1,
    '2': styles.w2,
    '3': styles.w3,
    '4': styles.w4,
    '5': styles.w5,
    'auto': styles.none,
  },
  dyn: channels.maxWidth.dyn,
}

const asMaxWidth = (value: number | 'auto'): string =>
  value === 'auto' ? 'none' : (primitiveTokens[`--sanity-container-${value}`] ?? 'none')

export interface ContainerOwnProps extends Omit<LayoutProps, 'width'>, GapProps, KitOwnProps {
  /** The widest the container grows, as an index into the container widths: 0 to 5 (v4's `width`). */
  width?: Responsive<number | 'auto'>
  /** Same as `width`, under the name `ui5` gives it. `width` wins when both are set */
  size?: Responsive<number | 'auto'>
}

export type ContainerProps<E extends ElementType = 'div'> = KitProps<ContainerOwnProps, E>

const MARGIN_PROPS = ['margin', 'marginX', 'marginLeft', 'marginRight']

/**
 * A centred column no wider than the container width at the current breakpoint.
 * @internal
 */
export function Container<E extends ElementType = 'div'>(props: ContainerProps<E>) {
  const {width, size, ...rest} = props as ContainerOwnProps & Record<string, unknown>
  const container: StyleXArg[] = [styles.container]
  addChannel(container, containerChannel, width ?? size ?? 2, asMaxWidth)
  if (!MARGIN_PROPS.some((name) => name in rest)) container.push(channels.marginX.styles['auto'])
  return layoutElement('Container', 'div', container, rest)
}
