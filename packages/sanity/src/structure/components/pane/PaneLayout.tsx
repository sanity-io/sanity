import {clsx} from 'clsx'
import {type HTMLProps, useEffect, useMemo, useState} from 'react'
import {PaneLayoutContext} from 'sanity/_singletons'
import {Flex, type LayoutProps} from 'ui5'

import {useElementSize} from '../../../ui-components/hooks/useElementSize'
import {toneClassName} from '../../../ui-components/tones/tones'
import {paneLayoutRoot} from './PaneLayout.css'
import {createPaneLayoutController, type PaneLayoutState} from './paneLayoutController'
import {type PaneLayoutContextValue} from './types'

/**
 *
 * @hidden
 * @beta This API will change. DO NOT USE IN PRODUCTION.
 */
export interface PaneLayoutProps {
  minWidth?: number
  onCollapse?: () => void
  onExpand?: () => void
}

/**
 *
 * This API will change. DO NOT USE IN PRODUCTION.
 * @hidden
 * @beta
 */
export function PaneLayout(
  props: PaneLayoutProps &
    Omit<LayoutProps, 'tone' | 'minWidth'> &
    Omit<HTMLProps<HTMLDivElement>, keyof LayoutProps | 'as' | 'ref' | 'wrap'>,
) {
  const {children, className, minWidth, onCollapse, onExpand, ...restProps} = props
  const [controller] = useState(() => createPaneLayoutController())
  const [rootElement, setRootElement] = useState<HTMLDivElement | null>(null)
  const rootSize = useElementSize(rootElement)
  const width = rootSize?.border.width
  const collapsed = width === undefined || !minWidth ? undefined : width < minWidth
  const [state, setState] = useState<PaneLayoutState>({
    expandedElement: null,
    panes: [],
    resizing: false,
  })

  // Set root element
  useEffect(() => controller.setRootElement(rootElement), [controller, rootElement])

  // Set root size
  useEffect(() => controller.setRootWidth(width || 0), [controller, width])

  // Subscribe to state changes
  useEffect(() => controller.subscribe(setState), [controller])

  // Call the `onCollapse` and `onExpand` callbacks as the `collapsed` boolean changes
  useEffect(() => {
    if (collapsed === undefined) return
    if (collapsed && onCollapse) onCollapse()
    if (!collapsed && onExpand) onExpand()
  }, [collapsed, onCollapse, onExpand])

  // This is the context value that gives each pane the information they need
  const paneLayout: PaneLayoutContextValue = useMemo(
    () => ({
      collapse: controller.collapse,
      collapsed,
      expand: controller.expand,
      expandedElement: state.expandedElement,
      mount: controller.mount,
      panes: state.panes,
      resize: controller.resize,
      resizing: state.resizing,
    }),
    [collapsed, controller, state.expandedElement, state.panes, state.resizing],
  )

  return (
    <PaneLayoutContext.Provider value={paneLayout}>
      <Flex
        className={clsx(toneClassName(), paneLayoutRoot, className)}
        data-ui="PaneLayout"
        overflow={collapsed ? undefined : 'auto'}
        position="relative"
        zIndex={1}
        {...restProps}
        data-collapsed={collapsed ? '' : undefined}
        // The `data-resizing` attribute is used to improve cursor behavior
        data-resizing={state.resizing ? '' : undefined}
        // The `data-mounted` attribute is used to fade in the layout and prevent flash of
        // non-collapsed panes
        data-mounted={width ? '' : undefined}
        ref={setRootElement}
      >
        {children}
      </Flex>
    </PaneLayoutContext.Provider>
  )
}
