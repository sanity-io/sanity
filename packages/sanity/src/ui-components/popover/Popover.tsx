import {type Overflow, type Placement, type Radius, type Shadow, type Space, Flex} from '@sanity/ui'
import {clsx} from 'clsx'
import {
  cloneElement,
  type CSSProperties,
  type ComponentProps,
  isValidElement,
  type ReactElement,
  type ReactNode,
  type RefAttributes,
  useId,
  useLayoutEffect,
  useMemo,
} from 'react'

import {composeRefs} from '../hooks/composeRefs'
import {LayerProvider} from '../layer/LayerProvider'
import {toneClassName, type CardTone} from '../tones/tones'
import {constrainedSize, inheritedSurface, matchesReferenceWidth, popover} from './Popover.css'

/** @internal */
export interface PopoverProps {
  /** The element the popover anchors to, when `referenceElement` is not set. */
  children?: ReactElement<{style?: CSSProperties}>
  content?: ReactNode
  /** Shows the popover while `true`. The popover is not dismissed by Escape or an outside click. */
  open?: boolean
  /** The element the popover anchors to. */
  referenceElement?: HTMLElement | null
  /** Where the popover sits relative to its anchor. The browser flips it when it would overflow. */
  placement?: Placement
  /** Never outgrow the viewport. Content in a flex column with `min-height: 0` shrinks. */
  constrainSize?: boolean
  /** Make the popover as wide as its anchor. */
  matchReferenceWidth?: boolean
  /** Paint the popover in a tone. Without one it paints with the `--card-*` colours it inherits. */
  tone?: CardTone
  radius?: Radius
  shadow?: Shadow
  padding?: Space
  overflow?: Overflow
  /** A CSS length, or a number of pixels. */
  width?: number | string
  /**
   * No effect. The popover renders in the browser's top layer, where overflow ancestors cannot
   * clip it, so it needs no portal.
   */
  portal?: boolean | string
  /** No effect. The popover has no arrow. */
  arrow?: boolean
  /** No effect. */
  size?: number
  /** No effect. CSS `position-try-fallbacks` flips the popover. */
  fallbackPlacements?: Placement[]
  /** No effect. The popover always fades in. */
  animate?: boolean
  /** No effect. The top layer stacks popovers by the time they opened. */
  zOffset?: number
  /** No effect. The viewport is the boundary. */
  floatingBoundary?: HTMLElement | null
  /** No effect. The viewport is the boundary. */
  referenceBoundary?: HTMLElement | null
  /** No effect. CSS anchor positioning keeps the popover in the viewport. */
  preventOverflow?: boolean
  /** No effect. */
  __unstable_margins?: [number, number, number, number]
  /** No effect. The popover reads the colour scheme of the page. */
  scheme?: string
}

const POPOVER_MANUAL = 'manual'

function toCssLength(value: number | string | undefined): string | undefined {
  return typeof value === 'number' ? `${value}px` : value
}

/**
 * A controlled popover on the native Popover API (`popover="manual"`), positioned by CSS anchor
 * positioning with `@sanity/ui` 5's placement classes. It keeps the v4 controlled contract: the
 * caller owns `open` and anchors the popover to the child or to `referenceElement`.
 *
 * @internal
 */
export function Popover(
  props: PopoverProps &
    Omit<ComponentProps<'div'>, 'children' | 'content' | 'ref'> &
    RefAttributes<HTMLDivElement>,
) {
  const {
    children,
    className,
    constrainSize,
    content,
    matchReferenceWidth,
    open = false,
    overflow = 'hidden',
    padding = 0,
    placement = 'bottom',
    radius = 3,
    ref,
    referenceElement,
    shadow = 3,
    style,
    tone,
    width,
    // Props with no effect on the native popover, kept so existing call sites still type-check
    animate: _animate,
    arrow: _arrow,
    fallbackPlacements: _fallbackPlacements,
    floatingBoundary: _floatingBoundary,
    portal: _portal,
    preventOverflow: _preventOverflow,
    referenceBoundary: _referenceBoundary,
    scheme: _scheme,
    size: _size,
    zOffset: _zOffset,
    __unstable_margins: _margins,
    ...rest
  } = props

  const anchorName = `--sanity-popover-${useId().replaceAll(/[^\w-]/g, '')}`

  useLayoutEffect(() => {
    if (!referenceElement) return undefined
    const previous = referenceElement.style.getPropertyValue('anchor-name')
    referenceElement.style.setProperty(
      'anchor-name',
      previous ? `${previous}, ${anchorName}` : anchorName,
    )
    return () => {
      const current = referenceElement.style.getPropertyValue('anchor-name')
      const remaining = current
        .split(',')
        .map((name) => name.trim())
        .filter((name) => name && name !== anchorName)
        .join(', ')
      if (remaining) referenceElement.style.setProperty('anchor-name', remaining)
      else referenceElement.style.removeProperty('anchor-name')
    }
  }, [anchorName, referenceElement])

  const popoverRef = useMemo(
    () =>
      composeRefs<HTMLDivElement>((node) => {
        if (node && !node.matches(':popover-open')) {
          node.showPopover()
        }
      }, ref),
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
        <LayerProvider>
          <Flex
            data-ui="Popover"
            data-placement={placement}
            data-ui-popover-frame=""
            {...rest}
            className={clsx(
              popover,
              `sui-placement-${placement}`,
              tone ? toneClassName(tone) : inheritedSurface,
              constrainSize && constrainedSize,
              matchReferenceWidth && matchesReferenceWidth,
              className,
            )}
            flexDirection="column"
            overflow={overflow}
            padding={padding}
            popover={POPOVER_MANUAL}
            radius={radius}
            ref={popoverRef}
            shadow={shadow}
            style={{
              ...style,
              positionAnchor: anchorName,
              width: toCssLength(width) ?? style?.width,
            }}
          >
            {content}
          </Flex>
        </LayerProvider>
      )}
    </>
  )
}
