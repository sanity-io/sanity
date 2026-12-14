import {
  cloneElement,
  type ComponentProps,
  type CSSProperties,
  isValidElement,
  type ReactElement,
  type ReactNode,
  type Ref,
  useCallback,
  useId,
  useLayoutEffect,
} from 'react'
import {type Placement} from '@sanity/ui'

import {cx} from '../util/cx'
import * as styles from './VisionPopover.module.css'

const POPOVER_MANUAL = 'manual'

export interface VisionPopoverProps extends Omit<
  ComponentProps<'div'>,
  'children' | 'content' | 'ref'
> {
  /** The element the popover anchors to, when `referenceElement` is not set */
  children?: ReactElement<{style?: CSSProperties}>
  content?: ReactNode
  /** Shows the popover while `true`. Neither Escape nor a click outside dismisses it. */
  open?: boolean
  /** The element the popover anchors to */
  referenceElement?: HTMLElement | null
  /** Where the popover sits relative to its anchor. The browser flips it when it would overflow. */
  placement?: Placement
  /** Never outgrow the viewport. Content in a flex column with `min-height: 0` shrinks. */
  constrainSize?: boolean
  /** Make the popover as wide as its anchor */
  matchReferenceWidth?: boolean
  ref?: Ref<HTMLDivElement>
}

/**
 * A controlled popover on the native Popover API (`popover={POPOVER_MANUAL}`), positioned by CSS anchor
 * positioning with `@sanity/ui` 5's placement classes. The caller owns `open` and anchors the
 * popover to the child or to `referenceElement`. It renders in the top layer, where an
 * `overflow` ancestor cannot clip it.
 */
export function VisionPopover(props: VisionPopoverProps) {
  const {
    children,
    className,
    constrainSize,
    content,
    matchReferenceWidth,
    open = false,
    placement = 'bottom',
    ref,
    referenceElement,
    style,
    ...rest
  } = props
  const anchorName = `--vision-popover-${useId().replaceAll(/[^\w-]/g, '')}`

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

  const setPopover = useCallback(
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
        <div
          data-placement={placement}
          {...rest}
          className={cx(
            styles.popover,
            `sui-placement-${placement}`,
            constrainSize && styles.constrained,
            matchReferenceWidth && styles.matchesReferenceWidth,
            className,
          )}
          popover={POPOVER_MANUAL}
          ref={setPopover}
          style={{...style, positionAnchor: anchorName}}
        >
          {content}
        </div>
      )}
    </>
  )
}
