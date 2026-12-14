import {css} from '#styled-system/css'

export const svgContainer = css({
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
})

export const styledSvg = css({
  display: 'block',
  overflow: 'visible',
  shapeRendering: 'crispEdges',
})

export const darkenedOverlay = css({
  fill: 'rgba(0, 0, 0, 0.5)',
  pointerEvents: 'none',
})

export const cropRect = css({
  'fill': 'none',
  'stroke': 'rgba(255, 255, 255, .5)',
  'strokeOpacity': 1,
  'strokeWidth': '1px',
  'outline': 'none',
  '&[data-hovered]': {
    stroke: 'rgba(255, 255, 255, 1)',
  },
  '&[data-focused]': {
    stroke: 'var(--card-focus-ring-color)',
    strokeWidth: '2px',
    filter: 'drop-shadow(0px 0px 2px rgba(0, 0, 0, 0.3))',
  },
})

const handle = {
  'fill': '#fff',
  'stroke': '#000',
  'strokeWidth': 1,
  'outline': 'none',
  '&[data-focused]': {
    stroke: 'var(--card-focus-ring-color)',
  },
} as const

export const cropCornerHandle = css(handle)

export const cropEdgeHandle = css(handle)

export const hotspotHandle = css(handle)

export const hotspotEllipse = css({
  'fill': 'transparent',
  'stroke': 'rgba(255, 255, 255, .5)',
  'strokeOpacity': 1,
  'strokeWidth': '1px',
  'outline': 'none',
  '&[data-hovered]': {
    stroke: 'rgba(255, 255, 255, 1)',
  },
  '&[data-focused]': {
    stroke: 'var(--card-focus-ring-color)',
    strokeWidth: '2px',
  },
})

export const cropHandleInteractionArea = css({
  fill: 'transparent',
  stroke: 'transparent',
  pointerEvents: 'all',
})

export const hotspotHandleInteractionArea = cropHandleInteractionArea

export const guidelines = css({
  stroke: 'var(--card-fg-color)',
  strokeOpacity: 0.2,
  strokeWidth: '1px',
  strokeDasharray: '3, 3',
  pointerEvents: 'none',
})

export const cropDimensionsBadgeGroup = css({
  'opacity': 0,
  'transition': 'opacity 0.15s',
  '&[data-visible]': {
    opacity: 1,
  },
})

export const cropDimensionsBadgeRect = css({
  fill: 'var(--card-focus-ring-color)',
  rx: 'var(--sui-radius-1)',
})

export const cropDimensionsBadgeText = css({
  fill: '#fff',
  fontFamily: 'var(--sui-sans)',
  fontSize: 'var(--sanity-font-text-0-font-size)',
  letterSpacing: 'var(--sanity-font-text-0-letter-spacing)',
  fontWeight: 'var(--sanity-font-text-weight-medium)',
  pointerEvents: 'none',
})
