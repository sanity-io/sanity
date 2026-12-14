import './Popover.css'

import {
  cloneElement,
  type CSSProperties,
  isValidElement,
  type ReactElement,
  type ReactNode,
  type Ref,
  useCallback,
  useId,
  useLayoutEffect,
} from 'react'
import {Flex, type Placement} from 'ui5'

interface PopoverProps {
  /** The element the popover anchors to, when `referenceElement` is not set. */
  children?: ReactElement<{style?: CSSProperties}>
  className?: string
  content?: ReactNode
  /** Shows the popover while `true`. The owner dismisses it: it ignores Escape and outside clicks. */
  open?: boolean
  /** The element the popover anchors to. */
  referenceElement?: HTMLElement | null
  /** Where the popover sits relative to its anchor. The browser flips it when it would overflow. */
  placement?: Placement
  ref?: Ref<HTMLDivElement>
}

/**
 * A controlled popover: `@sanity/ui` 5's own `Popover` is opened by its trigger, and Radar opens
 * its popovers from chart dots and from state. It renders `popover="manual"` in the top layer,
 * positioned by CSS anchor positioning with `@sanity/ui` 5's placement classes.
 */
export function Popover(props: PopoverProps) {
  const {
    children,
    className,
    content,
    open = false,
    placement = 'bottom',
    ref,
    referenceElement,
  } = props
  const anchorName = `--radar-popover-${useId().replaceAll(/[^\w-]/g, '')}`

  useLayoutEffect(() => {
    if (!referenceElement) return undefined
    const previous = referenceElement.style.getPropertyValue('anchor-name')
    referenceElement.style.setProperty(
      'anchor-name',
      previous ? `${previous}, ${anchorName}` : anchorName,
    )
    return () => {
      const remaining = referenceElement.style
        .getPropertyValue('anchor-name')
        .split(',')
        .map((name) => name.trim())
        .filter((name) => name && name !== anchorName)
        .join(', ')
      if (remaining) referenceElement.style.setProperty('anchor-name', remaining)
      else referenceElement.style.removeProperty('anchor-name')
    }
  }, [anchorName, referenceElement])

  const showOnMount = useCallback(
    (node: HTMLDivElement | null) => {
      if (node && !node.matches(':popover-open')) node.showPopover()
      if (typeof ref === 'function') ref(node)
      else if (ref) ref.current = node
    },
    [ref],
  )

  const anchor =
    isValidElement(children) && !referenceElement
      ? cloneElement(children, {style: {...children.props.style, anchorName}})
      : children

  return (
    <>
      {anchor}
      {open && (
        <Flex
          className={['radar-popover', `sui-placement-${placement}`, className]
            .filter(Boolean)
            .join(' ')}
          flexDirection="column"
          // Capped to the viewport in the top layer, where scrolling the page reveals nothing
          overflow="auto"
          popover="manual"
          radius={3}
          ref={showOnMount}
          shadow={3}
          style={{positionAnchor: anchorName}}
        >
          {content}
        </Flex>
      )}
    </>
  )
}
