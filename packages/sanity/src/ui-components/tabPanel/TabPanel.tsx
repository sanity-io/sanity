import {Box, type BoxProps} from '@sanity/ui'
import {type ComponentProps} from 'react'

/** @internal */
export type TabPanelProps = Omit<ComponentProps<'div'>, 'role'> &
  Omit<BoxProps, 'as' | 'display' | 'ref'> & {
    /**
     * The v4 shorthand for a growing, shrinking flex child with a zero basis. Use `flexGrow`,
     * `flexShrink` and `flexBasis` instead.
     */
    flex?: number
  }

/**
 * The content a `Tab` controls: a `tabpanel` that is part of the tab order, linked to its tab with
 * `aria-labelledby` and the tab's `aria-controls`.
 *
 * @internal
 */
export function TabPanel({flex, ...props}: TabPanelProps) {
  return (
    <Box
      data-ui="TabPanel"
      tabIndex={0}
      {...(flex === undefined ? undefined : {flexBasis: '0%', flexGrow: flex, flexShrink: 1})}
      {...props}
      // `display` from `Box` is a class, which the browser's `[hidden]` rule does not beat
      display={props.hidden ? 'none' : undefined}
      role="tabpanel"
    />
  )
}
