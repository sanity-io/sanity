import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

import {useKitTheme} from '../../../../../../ui-kit'
import {
  cropCornerHandle,
  cropDimensionsBadgeGroup,
  cropDimensionsBadgeRect,
  cropDimensionsBadgeText,
  cropEdgeHandle,
  cropHandleInteractionArea,
  cropRect,
  darkenedOverlay,
  guidelines,
  hotspotEllipse,
  hotspotHandle,
  hotspotHandleInteractionArea,
  styledSVG,
  svgContainer,
} from './ToolSVG.css'

export interface StyledElementProps {
  $focused?: boolean
  $hovered?: boolean
}

type StateProps = {'data-focused'?: string; 'data-hovered'?: string}

function stateProps({$focused, $hovered}: StyledElementProps): StateProps {
  return {
    'data-focused': $focused ? '' : undefined,
    'data-hovered': $hovered ? '' : undefined,
  }
}

export function SVGContainer(props: ComponentProps<'div'>) {
  const {className, ...rest} = props
  return <div {...rest} className={clsx(svgContainer, className)} />
}

export function StyledSVG(props: ComponentProps<'svg'>) {
  const {className, ...rest} = props
  return <svg {...rest} className={clsx(styledSVG, className)} />
}

export function DarkenedOverlay(props: ComponentProps<'rect'>) {
  const {className, ...rest} = props
  return <rect {...rest} className={clsx(darkenedOverlay, className)} />
}

export function CropRect(props: ComponentProps<'rect'> & StyledElementProps) {
  const {$focused, $hovered, className, ...rest} = props
  return (
    <rect {...rest} {...stateProps({$focused, $hovered})} className={clsx(cropRect, className)} />
  )
}

export function CropCornerHandle(props: ComponentProps<'path'> & StyledElementProps) {
  const {$focused, $hovered, className, ...rest} = props
  return (
    <path
      {...rest}
      {...stateProps({$focused, $hovered})}
      className={clsx(cropCornerHandle, className)}
    />
  )
}

export function CropEdgeHandle(props: ComponentProps<'rect'> & StyledElementProps) {
  const {$focused, $hovered, className, ...rest} = props
  return (
    <rect
      {...rest}
      {...stateProps({$focused, $hovered})}
      className={clsx(cropEdgeHandle, className)}
    />
  )
}

export function HotspotEllipse(props: ComponentProps<'ellipse'> & StyledElementProps) {
  const {$focused, $hovered, className, ...rest} = props
  return (
    <ellipse
      {...rest}
      {...stateProps({$focused, $hovered})}
      className={clsx(hotspotEllipse, className)}
    />
  )
}

export function HotspotHandle(props: ComponentProps<'circle'> & StyledElementProps) {
  const {$focused, $hovered, className, ...rest} = props
  return (
    <circle
      {...rest}
      {...stateProps({$focused, $hovered})}
      className={clsx(hotspotHandle, className)}
    />
  )
}

export function CropHandleInteractionArea(props: ComponentProps<'rect'> & StyledElementProps) {
  const {$focused, $hovered, className, ...rest} = props
  return (
    <rect
      {...rest}
      {...stateProps({$focused, $hovered})}
      className={clsx(cropHandleInteractionArea, className)}
    />
  )
}

export function HotspotHandleInteractionArea(props: ComponentProps<'circle'>) {
  const {className, ...rest} = props
  return <circle {...rest} className={clsx(hotspotHandleInteractionArea, className)} />
}

export function Guidelines(props: ComponentProps<'g'>) {
  const {className, ...rest} = props
  return <g {...rest} className={clsx(guidelines, className)} />
}

export function CropDimensionsBadgeGroup(props: ComponentProps<'g'> & {$visible: boolean}) {
  const {$visible, className, ...rest} = props
  return (
    <g
      {...rest}
      data-visible={$visible ? '' : undefined}
      className={clsx(cropDimensionsBadgeGroup, className)}
    />
  )
}

export function CropDimensionsBadgeRect(props: ComponentProps<'rect'>) {
  const {className, ...rest} = props
  const {radius} = useKitTheme()
  return <rect rx={radius[1]} {...rest} className={clsx(cropDimensionsBadgeRect, className)} />
}

export function CropDimensionsBadgeText(props: ComponentProps<'text'>) {
  const {className, ...rest} = props
  return <text {...rest} className={clsx(cropDimensionsBadgeText, className)} />
}
