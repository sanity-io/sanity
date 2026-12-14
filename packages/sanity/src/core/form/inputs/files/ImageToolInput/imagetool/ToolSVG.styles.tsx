import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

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
  styledSvg,
  svgContainer,
} from './ToolSVG.css'

export interface StyledElementProps {
  $focused?: boolean
  $hovered?: boolean
}

const flag = (value: boolean | undefined) => (value ? '' : undefined)

export function SVGContainer({className, ...rest}: ComponentProps<'div'>) {
  return <div {...rest} className={clsx(svgContainer, className)} />
}

export function StyledSVG({className, ...rest}: ComponentProps<'svg'>) {
  return <svg {...rest} className={clsx(styledSvg, className)} />
}

export function DarkenedOverlay({className, ...rest}: ComponentProps<'rect'>) {
  return <rect {...rest} className={clsx(darkenedOverlay, className)} />
}

export function CropRect({
  $focused,
  $hovered,
  className,
  ...rest
}: ComponentProps<'rect'> & StyledElementProps) {
  return (
    <rect
      {...rest}
      className={clsx(cropRect, className)}
      data-focused={flag($focused)}
      data-hovered={flag($hovered)}
    />
  )
}

export function CropCornerHandle({
  $focused,
  $hovered: _hovered,
  className,
  ...rest
}: ComponentProps<'path'> & StyledElementProps) {
  return (
    <path {...rest} className={clsx(cropCornerHandle, className)} data-focused={flag($focused)} />
  )
}

export function CropEdgeHandle({
  $focused,
  $hovered: _hovered,
  className,
  ...rest
}: ComponentProps<'rect'> & StyledElementProps) {
  return (
    <rect {...rest} className={clsx(cropEdgeHandle, className)} data-focused={flag($focused)} />
  )
}

export function HotspotEllipse({
  $focused,
  $hovered,
  className,
  ...rest
}: ComponentProps<'ellipse'> & StyledElementProps) {
  return (
    <ellipse
      {...rest}
      className={clsx(hotspotEllipse, className)}
      data-focused={flag($focused)}
      data-hovered={flag($hovered)}
    />
  )
}

export function HotspotHandle({
  $focused,
  $hovered: _hovered,
  className,
  ...rest
}: ComponentProps<'circle'> & StyledElementProps) {
  return (
    <circle {...rest} className={clsx(hotspotHandle, className)} data-focused={flag($focused)} />
  )
}

export function CropHandleInteractionArea({
  $focused: _focused,
  $hovered: _hovered,
  className,
  ...rest
}: ComponentProps<'rect'> & StyledElementProps) {
  return <rect {...rest} className={clsx(cropHandleInteractionArea, className)} />
}

export function HotspotHandleInteractionArea({className, ...rest}: ComponentProps<'circle'>) {
  return <circle {...rest} className={clsx(hotspotHandleInteractionArea, className)} />
}

export function Guidelines({className, ...rest}: ComponentProps<'g'>) {
  return <g {...rest} className={clsx(guidelines, className)} />
}

export function CropDimensionsBadgeGroup({
  $visible,
  className,
  ...rest
}: ComponentProps<'g'> & {$visible: boolean}) {
  return (
    <g
      {...rest}
      className={clsx(cropDimensionsBadgeGroup, className)}
      data-visible={flag($visible)}
    />
  )
}

export function CropDimensionsBadgeRect({className, ...rest}: ComponentProps<'rect'>) {
  return <rect {...rest} className={clsx(cropDimensionsBadgeRect, className)} />
}

export function CropDimensionsBadgeText({className, ...rest}: ComponentProps<'text'>) {
  return <text {...rest} className={clsx(cropDimensionsBadgeText, className)} />
}
