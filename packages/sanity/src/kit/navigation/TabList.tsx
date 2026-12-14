import * as stylex from '@stylexjs/stylex'
import {Tabs, TabsList} from '@ui-sdk/react/tabs'
import {Children, type HTMLProps, isValidElement, type ReactNode} from 'react'

import {gapStyles, type Responsive} from '../interactive/responsive'
import {layoutStyles, type LayoutProps} from '../primitives/layout'
import {sx} from '../sx'

const MANUAL = 'manual'

const styles = stylex.create({
  root: {display: 'contents'},
  list: {
    alignItems: 'center',
    boxSizing: 'border-box',
    display: 'flex',
    flexWrap: 'wrap',
    minWidth: 0,
  },
})

/** @public */
export interface TabListProps extends Omit<HTMLProps<HTMLDivElement>, 'as' | 'height' | 'ref'> {
  /** StyleX styles from the caller, applied last. */
  xstyle?: stylex.StyleXStyles
  children: ReactNode
  /** v4's `flex` item shorthand */
  flex?: LayoutProps['flex']
  gap?: Responsive<number>
}

function selectedTabId(children: ReactNode): string | null {
  for (const child of Children.toArray(children)) {
    if (isValidElement<{id?: string; selected?: boolean}>(child) && child.props.selected) {
      return child.props.id ?? null
    }
  }
  return null
}

/**
 * Same props as v4's `TabList`: the `Tab` children say which one is `selected`, and a click or
 * Enter on a tab runs its `onClick`. The tabs, not the list, own the selection, so the UI SDK
 * tabs never change it themselves. Arrow keys move focus only, as in v4.
 */
export function TabList(props: TabListProps) {
  const {children, className, flex, gap = 1, style, xstyle, ...rest} = props

  return (
    <Tabs
      {...sx(styles.root)}
      activation={MANUAL}
      onValueChange={(_value, details) => details.cancel()}
      value={selectedTabId(children)}
    >
      <TabsList
        {...rest}
        {...sx([styles.list, gapStyles(gap), layoutStyles({flex}), xstyle], className, style)}
        data-ui="TabList"
      >
        {children}
      </TabsList>
    </Tabs>
  )
}
