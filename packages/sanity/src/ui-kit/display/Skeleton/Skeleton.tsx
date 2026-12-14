import {clsx} from 'clsx'
import {type ComponentPropsWithRef, useEffect, useState} from 'react'

import {
  boxDefs,
  type FlexChildProps,
  type GridChildProps,
  type MarginProps,
  type OverflowProps,
  type PaddingProps,
  type Radius,
  type Responsive,
  shapeDefs,
  type SizeProps,
} from '../../props'
import {type CodeSize, type HeadingSize, type LabelSize, type TextSize} from '../../typography'
import {codeSize, headingSize, labelSize, textSize} from '../../typography/fontSize.css'
import {resolveKitProps} from '../../typography/resolveKitProps'
import {animated, hidden, skeleton, textHeight, visible} from './Skeleton.css'

const defs = {...boxDefs, radius: shapeDefs.radius}

/** @beta */
export interface SkeletonProps
  extends
    Omit<ComponentPropsWithRef<'div'>, 'height' | 'width' | 'children'>,
    PaddingProps,
    MarginProps,
    SizeProps,
    OverflowProps,
    FlexChildProps,
    GridChildProps {
  /** Sweeps a highlight across the skeleton */
  animated?: boolean
  /** Milliseconds to wait before the skeleton shows */
  delay?: number
  radius?: Responsive<Radius>
}

/**
 * A placeholder for content that is still loading.
 * @beta
 */
export function Skeleton({
  animated: isAnimated = false,
  className: classNameProp,
  delay,
  ...props
}: SkeletonProps) {
  const [elapsed, setElapsed] = useState(!delay)

  useEffect(() => {
    if (!delay) return undefined
    const timeout = setTimeout(() => setElapsed(true), delay)
    return () => clearTimeout(timeout)
  }, [delay])

  const {className, rest, style} = resolveKitProps({...props, className: classNameProp}, defs)

  return (
    <div
      data-ui="Skeleton"
      data-animated={isAnimated ? '' : undefined}
      data-hidden={delay && !elapsed ? '' : undefined}
      {...rest}
      className={clsx(
        skeleton,
        !delay || elapsed ? visible : hidden,
        isAnimated && animated,
        className,
      )}
      style={style}
    />
  )
}

/** @beta */
export interface TextSkeletonProps extends SkeletonProps {
  size?: Responsive<TextSize>
}

/**
 * A skeleton as high as the text it stands in for.
 * @beta
 */
export function TextSkeleton({className, size = 2, ...props}: TextSkeletonProps) {
  const {className: sizeClassName} = resolveKitProps({size}, {size: textSize})
  return (
    <Skeleton
      data-ui="TextSkeleton"
      data-size={Array.isArray(size) ? size.join(',') : size}
      {...props}
      className={clsx(sizeClassName, textHeight, className)}
    />
  )
}

/** @beta */
export interface LabelSkeletonProps extends SkeletonProps {
  size?: Responsive<LabelSize>
}

/** @beta */
export function LabelSkeleton({className, size = 2, ...props}: LabelSkeletonProps) {
  const {className: sizeClassName} = resolveKitProps({size}, {size: labelSize})
  return (
    <Skeleton
      data-ui="LabelSkeleton"
      data-size={Array.isArray(size) ? size.join(',') : size}
      {...props}
      className={clsx(sizeClassName, textHeight, className)}
    />
  )
}

/** @beta */
export interface HeadingSkeletonProps extends SkeletonProps {
  size?: Responsive<HeadingSize>
}

/** @beta */
export function HeadingSkeleton({className, size = 2, ...props}: HeadingSkeletonProps) {
  const {className: sizeClassName} = resolveKitProps({size}, {size: headingSize})
  return (
    <Skeleton
      data-ui="HeadingSkeleton"
      data-size={Array.isArray(size) ? size.join(',') : size}
      {...props}
      className={clsx(sizeClassName, textHeight, className)}
    />
  )
}

/** @beta */
export interface CodeSkeletonProps extends SkeletonProps {
  size?: Responsive<CodeSize>
}

/** @beta */
export function CodeSkeleton({className, size = 2, ...props}: CodeSkeletonProps) {
  const {className: sizeClassName} = resolveKitProps({size}, {size: codeSize})
  return (
    <Skeleton
      data-ui="CodeSkeleton"
      data-size={Array.isArray(size) ? size.join(',') : size}
      {...props}
      className={clsx(sizeClassName, textHeight, className)}
    />
  )
}
