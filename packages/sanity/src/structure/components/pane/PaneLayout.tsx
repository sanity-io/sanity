import * as stylex from '@stylexjs/stylex'
import {type HTMLProps, useEffect, useMemo, useState} from 'react'
import {PaneLayoutContext} from 'sanity/_singletons'

import {StudioCard, type StudioCardOwnProps, useElementSize} from '../../../core/astryx'
import {createPaneLayoutController, type PaneLayoutState} from './paneLayoutController'
import {type PaneLayoutContextValue} from './types'

const styles = stylex.create({
  root: {
    display: {
      'default': null,
      ':not([hidden])': 'flex',
    },
    transitionProperty: 'opacity',
    transitionDuration: '200ms',
    position: 'relative',
    zIndex: 1,
    paddingLeft: 'env(safe-area-inset-left)',
    paddingRight: 'env(safe-area-inset-right)',
    opacity: 0,
    outline: 'none',
  },
  scrollable: {
    overflow: 'auto',
  },
  mounted: {
    opacity: 1,
  },
  resizing: {
    pointerEvents: 'none',
  },
  flex: (flex: number) => ({flex}),
  fill: {
    height: '100%',
  },
})

type PaneLayoutCardProps = Omit<StudioCardOwnProps, 'as'>

/**
 *
 * @hidden
 * @beta This API will change. DO NOT USE IN PRODUCTION.
 */
export interface PaneLayoutProps {
  /** Grows the layout inside a flex parent, like the `flex` prop of a v4 `Card`. */
  flex?: number
  /** `'fill'` stretches the layout to the full height of its parent. */
  height?: 'fill'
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
    PaneLayoutCardProps &
    Omit<HTMLProps<HTMLDivElement>, 'as' | 'height' | 'ref' | 'wrap' | keyof PaneLayoutCardProps>,
) {
  const {children, flex, height, minWidth, onCollapse, onExpand, xstyle, ...restProps} = props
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
      <StudioCard
        data-ui="PaneLayout"
        {...restProps}
        xstyle={[
          styles.root,
          !collapsed && styles.scrollable,
          width ? styles.mounted : null,
          state.resizing ? styles.resizing : null,
          flex === undefined ? null : styles.flex(flex),
          height === 'fill' ? styles.fill : null,
          xstyle,
        ]}
        data-collapsed={collapsed ? '' : undefined}
        // The `data-resizing` attribute is used to improve cursor behavior
        data-resizing={state.resizing ? '' : undefined}
        // The `data-mounted` attribute is used to fade in the layout and prevent flash of
        // non-collapsed panes
        data-mounted={width ? '' : undefined}
        ref={setRootElement}
      >
        {children}
      </StudioCard>
    </PaneLayoutContext.Provider>
  )
}
