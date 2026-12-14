import {clsx} from 'clsx'
import {type HTMLProps} from 'react'

import {
  flexChildDefs,
  marginDefs,
  overflowDefs,
  paddingDefs,
  resolveProps,
  sizeDefs,
  type FlexChildProps,
  type MarginProps,
  type OverflowProps,
  type PaddingProps,
  type SizeProps,
} from '../props'
import {tabPanel} from './TabPanel.css'

/** @public */
export interface TabPanelOwnProps
  extends FlexChildProps, MarginProps, OverflowProps, PaddingProps, SizeProps {}

/** @public */
export type TabPanelProps = TabPanelOwnProps &
  Omit<
    HTMLProps<HTMLDivElement>,
    'aria-labelledby' | 'as' | 'id' | 'role' | keyof TabPanelOwnProps
  > & {
    /** The id of the `Tab` that shows this panel */
    'aria-labelledby': string
    'id': string
  }

const panelDefs = {...flexChildDefs, ...marginDefs, ...overflowDefs, ...paddingDefs, ...sizeDefs}

/**
 * The panel a `Tab` shows. Hide it with `hidden` while another tab is selected.
 *
 * @public
 */
export function TabPanel(props: TabPanelProps) {
  const {children, className, style, tabIndex = 0, ...rest} = props
  const {
    className: panelClassName,
    style: panelStyle,
    rest: domProps,
  } = resolveProps({...rest, className, style}, panelDefs)

  return (
    <div
      data-ui="TabPanel"
      {...domProps}
      className={clsx(tabPanel, panelClassName)}
      role="tabpanel"
      style={panelStyle}
      tabIndex={tabIndex}
    >
      {children}
    </div>
  )
}
