import * as stylex from '@stylexjs/stylex'
import {Tabs, TabsList} from '@ui-sdk/react/tabs'
import {type HTMLProps, type ReactNode, use, useCallback, useMemo, useState} from 'react'
import {KitTabSelectionContext} from 'sanity/_singletons'

import {gapStyles, type Responsive} from '../interactive/responsive'
import {type TabSelectionValue} from '../primitives/context'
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

/**
 * Same props as v4's `TabList`: the `Tab`s say which one is `selected`, and a click or Enter on a
 * tab runs its `onClick`. The tabs, not the list, own the selection, so the UI SDK tabs never
 * change it themselves. Arrow keys move focus only, as in v4. A `Tab` reports itself when it
 * mounts or changes, so it can sit in a Fragment or inside another component, not only be a direct
 * child. With several `selected`, the first to report wins.
 * @internal
 */
export function TabList(props: TabListProps) {
  const {children, className, flex, gap = 1, style, xstyle, ...rest} = props
  const [selection, setSelection] = useState<readonly string[]>([])
  const select = useCallback((id: string) => {
    setSelection((current) => (current.includes(id) ? current : [...current, id]))
    return () => setSelection((current) => current.filter((candidate) => candidate !== id))
  }, [])
  const context = useMemo<TabSelectionValue>(() => ({select}), [select])

  return (
    <Tabs
      {...sx(styles.root)}
      activation={MANUAL}
      onValueChange={(_value, details) => details.cancel()}
      value={selection[0] ?? null}
    >
      <TabsList
        data-ui="TabList"
        {...rest}
        {...sx([styles.list, gapStyles(gap), layoutStyles({flex}), xstyle], className, style)}
      >
        <KitTabSelectionContext value={context}>{children}</KitTabSelectionContext>
      </TabsList>
    </Tabs>
  )
}
