import {type BoxProps} from '../primitives/Box'
import {layoutElement} from '../primitives/layoutElement'

/** @public */
export interface TabPanelProps extends Omit<
  BoxProps,
  'as' | 'aria-labelledby' | 'id' | 'role' | 'ref'
> {
  'aria-labelledby': string
  'id': string
}

/**
 * Same props as v4's `TabPanel`, which is a `Box`. It stays a plain `tabpanel` element: the UI SDK
 * `TabsPanel` has to sit inside the same `Tabs` as its tabs, and v4 call sites render the panel
 * apart from the `TabList`, pairing the two by `id` and `aria-labelledby`.
 * @internal
 */
export function TabPanel(props: TabPanelProps) {
  return layoutElement('TabPanel', 'div', [], {...props, role: 'tabpanel'})
}
