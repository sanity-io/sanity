import {Tabs as BaseTabs} from '@base-ui/react/tabs'
import {clsx} from 'clsx'
import {type HTMLProps} from 'react'

import {TabListContext} from '../../_singletons/context/TabListContext'
import {baseValue} from '../menu/utils'
import {
  flexChildDefs,
  gapDefs,
  marginDefs,
  paddingDefs,
  resolveProps,
  type Responsive,
  type Space,
  type FlexChildProps,
  type MarginProps,
  type PaddingProps,
} from '../props'
import {tabList, tabListRoot} from './TabList.css'

/** @public */
export interface TabListOwnProps extends FlexChildProps, MarginProps, PaddingProps {
  /** The space between the tabs. `0.5` is half of the first step of the space scale */
  gap?: Responsive<Space | 0.5>
}

/** @public */
export type TabListProps = TabListOwnProps &
  Omit<HTMLProps<HTMLDivElement>, 'as' | 'height' | keyof TabListOwnProps>

const noop = () => {}

const listDefs = {...gapDefs, ...flexChildDefs, ...marginDefs, ...paddingDefs}

/**
 * The row of `Tab`s. The arrow keys, Home and End move the focus between the tabs, and a tab is
 * selected by pressing it, as the tab's `selected` prop says. Base UI's tabs supply the roving
 * focus, but not which tab is selected: the tabs of the studio say that themselves.
 *
 * @public
 */
export function TabList(props: TabListProps) {
  const {children, className, gap = 0, style, ...rest} = props
  const half = baseValue(gap) === 0.5
  const {
    className: listClassName,
    style: listStyle,
    rest: domProps,
  } = resolveProps({...rest, gap: half ? undefined : gap, className, style}, listDefs)

  return (
    <TabListContext value>
      <BaseTabs.Root className={tabListRoot} onValueChange={noop} value={null}>
        <BaseTabs.List
          data-half-gap={half ? '' : undefined}
          data-ui="TabList"
          {...domProps}
          className={clsx(tabList, listClassName)}
          style={listStyle}
        >
          {children}
        </BaseTabs.List>
      </BaseTabs.Root>
    </TabListContext>
  )
}
