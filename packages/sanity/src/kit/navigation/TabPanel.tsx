import {type StyleXStyles} from '@stylexjs/stylex'
import {type HTMLProps} from 'react'

import {paddingStyles, type Responsive} from '../interactive/responsive'
import {sx} from '../sx'

/** @public */
export interface TabPanelProps extends Omit<
  HTMLProps<HTMLDivElement>,
  'as' | 'aria-labelledby' | 'id' | 'role' | 'ref'
> {
  /** StyleX styles from the caller, applied last. */
  'xstyle'?: StyleXStyles
  'aria-labelledby': string
  'id': string
  'padding'?: Responsive<number>
}

/**
 * Same props as v4's `TabPanel`. It stays a plain `tabpanel` element: the UI SDK `TabsPanel` has to
 * sit inside the same `Tabs` as its tabs, and v4 call sites render the panel apart from the
 * `TabList`, pairing the two by `id` and `aria-labelledby`.
 */
export function TabPanel(props: TabPanelProps) {
  const {className, padding, style, xstyle, ...rest} = props
  return (
    <div
      {...rest}
      {...sx([padding === undefined ? [] : paddingStyles(padding), xstyle], className, style)}
      data-ui="TabPanel"
      role="tabpanel"
    />
  )
}
