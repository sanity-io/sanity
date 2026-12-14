import {clsx} from 'clsx'
import {type HTMLProps, useEffect, useMemo, useState} from 'react'
import {PaneLayoutContext} from 'sanity/_singletons'
import {Flex, type LayoutProps} from '@sanity/ui'

import {useElementSize} from '../../../ui-components/hooks/useElementSize'
import {type CardTone, toneClassName} from '../../../ui-components/tones/tones'
import {paneLayoutRoot} from './PaneLayout.css'
import {createPaneLayoutController, type PaneLayoutState} from './paneLayoutController'
import {type PaneLayoutContextValue} from './types'

/** The values the `flex` prop of `@sanity/ui` 4 took. */
type V4FlexValue = number | 'auto' | 'initial' | 'none'

/** The container widths of `@sanity/ui` 4 and 5: step 0 is 320px, up to step 5, 1920px. */
const CONTAINER_WIDTHS = [
  'var(--sui-container-0)',
  'var(--sui-container-1)',
  'var(--sui-container-2)',
  'var(--sui-container-3)',
  'var(--sui-container-4)',
  'var(--sui-container-5)',
]

/**
 *
 * @hidden
 * @beta This API will change. DO NOT USE IN PRODUCTION.
 */
export interface PaneLayoutProps {
  minWidth?: number
  onCollapse?: () => void
  onExpand?: () => void
  /**
   * The `flex` shorthand of `@sanity/ui` 4, kept so that existing callers work: a number is the
   * flex grow, with a basis of 0 as in CSS `flex: 1`. `flexGrow`, `flexShrink` and `flexBasis`
   * take precedence.
   */
  flex?: V4FlexValue
  /**
   * The tone of `@sanity/ui` 4, kept so that existing callers work. Defaults to `default`.
   */
  tone?: CardTone | 'inherit'
}

/**
 * Maps the `flex` of `@sanity/ui` 4 onto the grow, shrink and basis props of `@sanity/ui` 5, as
 * the CSS `flex` shorthand would set them.
 */
function flexProps(flex: V4FlexValue | undefined): FlexLonghands {
  if (flex === undefined) return {}
  if (typeof flex === 'number') return {flexBasis: '0%', flexGrow: flex, flexShrink: 1}
  if (flex === 'auto') return {flexBasis: 'auto', flexGrow: 1, flexShrink: 1}
  if (flex === 'none') return {flexBasis: 'auto', flexGrow: 0, flexShrink: 0}
  return {flexBasis: 'auto', flexGrow: 0, flexShrink: 1}
}

type FlexLonghands = Pick<LayoutProps, 'flexBasis' | 'flexGrow' | 'flexShrink'>

/** A `width` of `@sanity/ui` 4 was a container step; `@sanity/ui` 5's is a CSS length. */
function widthProp(width: LayoutProps['width'] | number): LayoutProps['width'] {
  if (typeof width === 'number') return CONTAINER_WIDTHS[width] ?? undefined
  return width
}

/**
 *
 * This API will change. DO NOT USE IN PRODUCTION.
 * @hidden
 * @beta
 */
export function PaneLayout(
  props: PaneLayoutProps &
    Omit<LayoutProps, 'tone' | 'minWidth' | 'width'> & {
      /** A CSS length, or a container step (`@sanity/ui` 4): 0 is 320px, 1 is 640px, up to 5. */
      width?: LayoutProps['width'] | number
    } & Omit<HTMLProps<HTMLDivElement>, keyof LayoutProps | 'as' | 'ref' | 'wrap'>,
) {
  const {
    children,
    className,
    flex,
    minWidth,
    onCollapse,
    onExpand,
    tone = 'default',
    width: widthProps,
    ...restProps
  } = props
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
        className={clsx(tone !== 'inherit' && toneClassName(tone), paneLayoutRoot, className)}
        data-ui="PaneLayout"
        overflow={collapsed ? undefined : 'auto'}
        position="relative"
        zIndex={1}
        {...flexProps(flex)}
        width={widthProp(widthProps)}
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
