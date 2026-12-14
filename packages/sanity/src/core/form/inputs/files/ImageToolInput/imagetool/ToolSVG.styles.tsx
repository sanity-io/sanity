import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ComponentProps} from 'react'

import {mergeStyleXProps} from '../../../../components/mergeStyleXProps'

const FOCUS_RING = semantic['--sanity-color-focus-ring']

const styles = stylex.create({
  container: {
    '-webkit-touch-callout': 'none',
    '-webkit-tap-highlight-color': 'transparent',
    'alignItems': 'center',
    'display': 'flex',
    'height': '100%',
    'justifyContent': 'center',
    'overflow': 'visible',
    'position': 'relative',
    'touchAction': 'none',
    'userSelect': 'none',
    'WebkitUserSelect': 'none',
    'width': '100%',
  },
  svg: {
    display: 'block',
    overflow: 'visible',
    shapeRendering: 'crispEdges',
  },
  darkened: {
    fill: 'rgba(0, 0, 0, 0.5)',
    pointerEvents: 'none',
  },
  cropRect: {
    fill: 'none',
    outline: 'none',
    stroke: 'rgba(255, 255, 255, .5)',
    strokeOpacity: 1,
    strokeWidth: '1px',
  },
  cropRectHovered: {
    stroke: 'rgba(255, 255, 255, 1)',
  },
  cropRectFocused: {
    filter: 'drop-shadow(0px 0px 2px rgba(0, 0, 0, 0.3))',
    stroke: FOCUS_RING,
    strokeWidth: '2px',
  },
  handle: {
    fill: '#fff',
    outline: 'none',
    stroke: '#000',
    strokeWidth: 1,
  },
  handleFocused: {
    stroke: FOCUS_RING,
  },
  hotspotEllipse: {
    fill: 'transparent',
    outline: 'none',
    stroke: 'rgba(255, 255, 255, .5)',
    strokeOpacity: 1,
    strokeWidth: '1px',
  },
  hotspotEllipseHovered: {
    stroke: 'rgba(255, 255, 255, 1)',
  },
  hotspotEllipseFocused: {
    stroke: FOCUS_RING,
    strokeWidth: '2px',
  },
  interactionArea: {
    fill: 'transparent',
    pointerEvents: 'all',
    stroke: 'transparent',
  },
  guidelines: {
    pointerEvents: 'none',
    stroke: 'var(--card-fg-color, currentColor)',
    strokeDasharray: '3, 3',
    strokeOpacity: 0.2,
    strokeWidth: '1px',
  },
  badgeGroup: {
    opacity: 0,
    transition: 'opacity 0.15s',
  },
  badgeGroupVisible: {
    opacity: 1,
  },
  badgeRect: {
    fill: FOCUS_RING,
  },
  badgeText: {
    fill: '#fff',
    fontFamily: primitives['--sanity-font-family-sans'],
    fontSize: primitives['--sanity-font-text-0-font-size'],
    fontWeight: 500,
    letterSpacing: primitives['--sanity-font-text-0-letter-spacing'],
    pointerEvents: 'none',
  },
})

export interface StyledElementProps {
  $focused?: boolean
  $hovered?: boolean
}

type WithStyleState<Props> = Omit<Props, 'className'> & StyledElementProps & {className?: string}

function withStyles(
  sx: ReturnType<typeof stylex.props>,
  props: {className?: string; style?: object},
) {
  return mergeStyleXProps(sx, props as {className?: string})
}

export function SVGContainer(props: ComponentProps<'div'>) {
  return <div {...props} {...withStyles(stylex.props(styles.container), props)} />
}

export function StyledSVG(props: ComponentProps<'svg'>) {
  return <svg {...props} {...withStyles(stylex.props(styles.svg), props)} />
}

export function DarkenedOverlay(props: ComponentProps<'rect'>) {
  return <rect {...props} {...withStyles(stylex.props(styles.darkened), props)} />
}

export function CropRect(props: WithStyleState<ComponentProps<'rect'>>) {
  const {$focused, $hovered, ...rest} = props
  const sx = stylex.props(
    styles.cropRect,
    $hovered && styles.cropRectHovered,
    $focused && styles.cropRectFocused,
  )

  return <rect {...rest} {...withStyles(sx, props)} />
}

export function CropCornerHandle(props: WithStyleState<ComponentProps<'path'>>) {
  const {$focused, $hovered: _hovered, ...rest} = props
  const sx = stylex.props(styles.handle, $focused && styles.handleFocused)

  return <path {...rest} {...withStyles(sx, props)} />
}

export function CropEdgeHandle(props: WithStyleState<ComponentProps<'rect'>>) {
  const {$focused, $hovered: _hovered, ...rest} = props
  const sx = stylex.props(styles.handle, $focused && styles.handleFocused)

  return <rect {...rest} {...withStyles(sx, props)} />
}

export function HotspotEllipse(props: WithStyleState<ComponentProps<'ellipse'>>) {
  const {$focused, $hovered, ...rest} = props
  const sx = stylex.props(
    styles.hotspotEllipse,
    $hovered && styles.hotspotEllipseHovered,
    $focused && styles.hotspotEllipseFocused,
  )

  return <ellipse {...rest} {...withStyles(sx, props)} />
}

export function HotspotHandle(props: WithStyleState<ComponentProps<'circle'>>) {
  const {$focused, $hovered: _hovered, ...rest} = props
  const sx = stylex.props(styles.handle, $focused && styles.handleFocused)

  return <circle {...rest} {...withStyles(sx, props)} />
}

export function CropHandleInteractionArea(props: WithStyleState<ComponentProps<'rect'>>) {
  const {$focused: _focused, $hovered: _hovered, ...rest} = props

  return <rect {...rest} {...withStyles(stylex.props(styles.interactionArea), props)} />
}

export function HotspotHandleInteractionArea(props: ComponentProps<'circle'>) {
  return <circle {...props} {...withStyles(stylex.props(styles.interactionArea), props)} />
}

export function Guidelines(props: ComponentProps<'g'>) {
  return <g {...props} {...withStyles(stylex.props(styles.guidelines), props)} />
}

export function CropDimensionsBadgeGroup(props: ComponentProps<'g'> & {$visible: boolean}) {
  const {$visible, ...rest} = props
  const sx = stylex.props(styles.badgeGroup, $visible && styles.badgeGroupVisible)

  return <g {...rest} {...withStyles(sx, props)} />
}

export function CropDimensionsBadgeRect(props: ComponentProps<'rect'>) {
  return <rect rx={1} {...props} {...withStyles(stylex.props(styles.badgeRect), props)} />
}

export function CropDimensionsBadgeText(props: ComponentProps<'text'>) {
  return <text {...props} {...withStyles(stylex.props(styles.badgeText), props)} />
}
