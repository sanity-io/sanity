import {primitives} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type CSSProperties, type ElementType, type HTMLProps, type Ref} from 'react'

import {sx} from '../sx'
import {layoutStyles, type Radius} from './layout'
import {type Responsive, type StyleXArg} from './responsive'
import {labelWeight} from './tones.styles'
import {type KitOwnProps, type KitProps} from './types'
import {sizeStyles} from './typography'

const styles = stylex.create({
  kbd: {
    display: 'inline-block',
    margin: 0,
    fontFamily: primitives['--sanity-font-family-mono'],
    color: 'var(--card-kbd-fg-color)',
    backgroundColor: 'var(--card-kbd-bg-color)',
    boxShadow: 'inset 0 0 0 1px var(--card-kbd-border-color)',
    boxSizing: 'border-box',
  },
  hotkeys: {display: 'inline-flex', alignItems: 'center', fontFamily: 'inherit'},
})

export interface KBDOwnProps extends KitOwnProps {
  /** An index into the text sizes: 0 to 4 */
  fontSize?: Responsive<number>
  padding?: Responsive<number>
  radius?: Responsive<Radius>
}

export type KBDProps<E extends ElementType = 'kbd'> = KitProps<KBDOwnProps, E>

/** A key of the keyboard. */
export function KBD<E extends ElementType = 'kbd'>(props: KBDProps<E>) {
  const {
    as,
    xstyle,
    className,
    style,
    fontSize = 1,
    padding = 1,
    radius = 2,
    ...rest
  } = props as KBDOwnProps & {as?: ElementType; className?: string; style?: CSSProperties}
  const all: StyleXArg[] = [styles.kbd]
  sizeStyles(all, 'code', fontSize, false)
  layoutStyles({padding, radius}, all)
  all.push(labelWeight.regular, xstyle)
  const Component = as ?? 'kbd'
  return <Component data-ui="KBD" {...rest} {...sx(all, className, style)} />
}

export interface HotkeysOwnProps extends KitOwnProps {
  fontSize?: Responsive<number>
  gap?: Responsive<number>
  padding?: Responsive<number>
  radius?: Responsive<Radius>
  keys?: string[]
}

export type HotkeysProps = HotkeysOwnProps &
  Omit<HTMLProps<HTMLElement>, 'as' | 'size' | 'ref'> & {
    /** The root `kbd` element. */
    ref?: Ref<HTMLElement>
  }

/**
 * The keys of a keyboard shortcut, each as a `KBD`, in a `kbd` root as in v4. It renders nothing
 * for no keys.
 * @internal
 */
export function Hotkeys(props: HotkeysProps) {
  const {fontSize, gap = 1, padding, radius, keys, xstyle, className, style, ...rest} = props
  if (!keys || keys.length === 0) return null
  const all: StyleXArg[] = [styles.hotkeys]
  layoutStyles({gap}, all)
  all.push(xstyle)
  return (
    <kbd data-ui="Hotkeys" {...rest} {...sx(all, className, style)}>
      {keys.map((key, index) => (
        <KBD key={`${key}-${index}`} fontSize={fontSize} padding={padding} radius={radius}>
          {key}
        </KBD>
      ))}
    </kbd>
  )
}
