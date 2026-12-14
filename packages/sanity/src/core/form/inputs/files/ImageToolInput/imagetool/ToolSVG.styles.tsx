import {primitives, semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ComponentProps} from 'react'

import {sx} from '../../../../../../kit/sx'

const FOCUS_RING = semantic['--sanity-color-focus-ring']

const styles = stylex.create({
  container: {
    position: 'relative',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    height: '100%',
    overflow: 'visible',
    touchAction: 'none',
    WebkitTouchCallout: 'none',
    WebkitTapHighlightColor: 'transparent',
    userSelect: 'none',
    WebkitUserSelect: 'none',
  },
  svg: {
    display: 'block',
    overflow: 'visible',
    shapeRendering: 'crispEdges',
  },
  darkenedOverlay: {
    fill: 'rgba(0, 0, 0, 0.5)',
    pointerEvents: 'none',
  },
  guidelines: {
    stroke: 'var(--card-fg-color)',
    strokeOpacity: 0.2,
    strokeWidth: '1px',
    strokeDasharray: '3, 3',
    pointerEvents: 'none',
  },
  badgeGroup: {
    transitionProperty: 'opacity',
    transitionDuration: '0.15s',
  },
  badgeGroupVisible: {opacity: 1},
  badgeGroupHidden: {opacity: 0},
  badgeRect: {
    fill: FOCUS_RING,
    rx: primitives['--sanity-radius-1'],
  },
  badgeText: {
    fill: '#fff',
    fontFamily: primitives['--sanity-font-family-sans'],
    fontSize: primitives['--sanity-font-text-0-font-size'],
    letterSpacing: primitives['--sanity-font-text-0-letter-spacing'],
    fontWeight: primitives['--sanity-font-text-weight-medium'],
    pointerEvents: 'none',
  },
  shapeOutline: {
    outline: 'none',
  },
  transparentArea: {
    fill: 'transparent',
    stroke: 'transparent',
    pointerEvents: 'all',
  },
  handle: {
    fill: '#fff',
    strokeWidth: 1,
    outline: 'none',
  },
  handleStroke: {stroke: '#000'},
  handleStrokeFocused: {stroke: FOCUS_RING},
  cropRect: {
    fill: 'none',
    strokeOpacity: 1,
    strokeWidth: '1px',
    outline: 'none',
  },
  cropRectFocused: {
    strokeWidth: '2px',
    filter: 'drop-shadow(0px 0px 2px rgba(0, 0, 0, 0.3))',
  },
  hotspotEllipse: {
    fill: 'transparent',
    strokeOpacity: 1,
    strokeWidth: '1px',
    outline: 'none',
  },
  hotspotEllipseFocused: {strokeWidth: '2px'},
  strokeRest: {stroke: 'rgba(255, 255, 255, .5)'},
  strokeHovered: {stroke: 'rgba(255, 255, 255, 1)'},
  strokeFocused: {stroke: FOCUS_RING},
})

export interface StyledElementProps {
  focused?: boolean
  hovered?: boolean
}

function outlineStroke({focused, hovered}: StyledElementProps) {
  if (focused) return styles.strokeFocused
  if (hovered) return styles.strokeHovered
  return styles.strokeRest
}

function handleStroke({focused}: StyledElementProps) {
  return focused ? styles.handleStrokeFocused : styles.handleStroke
}

export function SVGContainer(props: ComponentProps<'div'>) {
  const {className, style, ...rest} = props
  return <div {...rest} {...sx(styles.container, className, style)} />
}

export function StyledSVG(props: ComponentProps<'svg'>) {
  const {className, style, ...rest} = props
  return <svg {...rest} {...sx(styles.svg, className, style)} />
}

export function DarkenedOverlay(props: ComponentProps<'rect'>) {
  const {className, style, ...rest} = props
  return <rect {...rest} {...sx(styles.darkenedOverlay, className, style)} />
}

export function CropRect(props: ComponentProps<'rect'> & StyledElementProps) {
  const {focused, hovered, className, style, ...rest} = props
  return (
    <rect
      {...rest}
      {...sx(
        [styles.cropRect, outlineStroke({focused, hovered}), focused && styles.cropRectFocused],
        className,
        style,
      )}
    />
  )
}

export function CropCornerHandle(props: ComponentProps<'path'> & StyledElementProps) {
  const {focused, hovered: _hovered, className, style, ...rest} = props
  return <path {...rest} {...sx([styles.handle, handleStroke({focused})], className, style)} />
}

export function CropEdgeHandle(props: ComponentProps<'rect'> & StyledElementProps) {
  const {focused, hovered: _hovered, className, style, ...rest} = props
  return <rect {...rest} {...sx([styles.handle, handleStroke({focused})], className, style)} />
}

export function HotspotEllipse(props: ComponentProps<'ellipse'> & StyledElementProps) {
  const {focused, hovered, className, style, ...rest} = props
  return (
    <ellipse
      {...rest}
      {...sx(
        [
          styles.hotspotEllipse,
          outlineStroke({focused, hovered}),
          focused && styles.hotspotEllipseFocused,
        ],
        className,
        style,
      )}
    />
  )
}

export function HotspotHandle(props: ComponentProps<'circle'> & StyledElementProps) {
  const {focused, hovered: _hovered, className, style, ...rest} = props
  return <circle {...rest} {...sx([styles.handle, handleStroke({focused})], className, style)} />
}

export function CropHandleInteractionArea(props: ComponentProps<'rect'>) {
  const {className, style, ...rest} = props
  return <rect {...rest} {...sx(styles.transparentArea, className, style)} />
}

export function HotspotHandleInteractionArea(props: ComponentProps<'circle'>) {
  const {className, style, ...rest} = props
  return <circle {...rest} {...sx(styles.transparentArea, className, style)} />
}

export function Guidelines(props: ComponentProps<'g'>) {
  const {className, style, ...rest} = props
  return <g {...rest} {...sx(styles.guidelines, className, style)} />
}

export function CropDimensionsBadgeGroup(props: ComponentProps<'g'> & {visible: boolean}) {
  const {visible, className, style, ...rest} = props
  return (
    <g
      {...rest}
      {...sx(
        [styles.badgeGroup, visible ? styles.badgeGroupVisible : styles.badgeGroupHidden],
        className,
        style,
      )}
    />
  )
}

export function CropDimensionsBadgeRect(props: ComponentProps<'rect'>) {
  const {className, style, ...rest} = props
  return <rect {...rest} {...sx(styles.badgeRect, className, style)} />
}

export function CropDimensionsBadgeText(props: ComponentProps<'text'>) {
  const {className, style, ...rest} = props
  return <text {...rest} {...sx(styles.badgeText, className, style)} />
}
