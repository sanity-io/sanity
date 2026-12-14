import {css} from '#styled-system/css'

// The strokes sit on top of the image the user edits, whatever the scheme: white lines, and a black
// outline on the handles, until the ring takes over on focus.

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

export const styledSVG = css({
  display: 'block',
  overflow: 'visible',
  shapeRendering: 'crispEdges',
})

export const darkenedOverlay = css({
  fill: 'color-mix(in srgb, {colors.palette.black} 50%, transparent)',
  pointerEvents: 'none',
})

export const cropRect = css({
  'fill': 'none',
  'stroke': 'color-mix(in srgb, {colors.palette.white} 50%, transparent)',
  'strokeOpacity': 1,
  'strokeWidth': '1px',
  'outline': 'none',
  '&[data-hovered]:not([data-focused])': {stroke: '{colors.palette.white}'},
  '&[data-focused]': {
    stroke: '{colors.focus-ring}',
    strokeWidth: '2px',
    filter: 'drop-shadow(0px 0px 2px color-mix(in srgb, {colors.palette.black} 30%, transparent))',
  },
})

export const cropCornerHandle = css({
  'fill': '{colors.palette.white}',
  'stroke': '{colors.palette.black}',
  'strokeWidth': '1',
  'outline': 'none',
  '&[data-focused]': {stroke: '{colors.focus-ring}'},
})

export const cropEdgeHandle = css({
  'fill': '{colors.palette.white}',
  'stroke': '{colors.palette.black}',
  'strokeWidth': '1',
  'outline': 'none',
  '&[data-focused]': {stroke: '{colors.focus-ring}'},
})

export const hotspotEllipse = css({
  'fill': 'transparent',
  'stroke': 'color-mix(in srgb, {colors.palette.white} 50%, transparent)',
  'strokeOpacity': 1,
  'strokeWidth': '1px',
  'outline': 'none',
  '&[data-hovered]:not([data-focused])': {stroke: '{colors.palette.white}'},
  '&[data-focused]': {
    stroke: '{colors.focus-ring}',
    strokeWidth: '2px',
  },
})

export const hotspotHandle = css({
  'fill': '{colors.palette.white}',
  'stroke': '{colors.palette.black}',
  'strokeWidth': '1',
  'outline': 'none',
  '&[data-focused]': {stroke: '{colors.focus-ring}'},
})

export const cropHandleInteractionArea = css({
  fill: 'transparent',
  stroke: 'transparent',
  pointerEvents: 'all',
})

export const hotspotHandleInteractionArea = css({
  fill: 'transparent',
  stroke: 'transparent',
  pointerEvents: 'all',
})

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
  '&[data-visible]': {opacity: 1},
})

export const cropDimensionsBadgeRect = css({
  fill: '{colors.focus-ring}',
})

export const cropDimensionsBadgeText = css({
  fill: '{colors.palette.white}',
  fontFamily: '{fonts.sans}',
  fontSize: '{fontSizes.text.0}',
  letterSpacing: '{letterSpacings.text.0}',
  fontWeight: '{fontWeights.text.medium}',
  pointerEvents: 'none',
})
