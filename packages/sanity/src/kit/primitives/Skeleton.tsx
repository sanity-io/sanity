import * as stylex from '@stylexjs/stylex'
import {type StyleXStyles} from '@stylexjs/stylex'
import {type HTMLProps, type Ref} from 'react'

import {sx} from '../sx'
import {layoutStyles, splitLayoutProps, type LayoutProps} from './layout'
import {type Responsive, type StyleXArg} from './responsive'
import {primitiveTokens} from './tokens'
import {type KitOwnProps} from './types'
import {type FontFamily} from './typography'

const shimmer = stylex.keyframes({
  from: {transform: 'translateX(-100%)'},
  to: {transform: 'translateX(100%)'},
})

const fadeIn = stylex.keyframes({from: {opacity: 0}, to: {opacity: 1}})

const styles = stylex.create({
  skeleton: {
    position: 'relative',
    display: 'block',
    overflow: 'hidden',
    backgroundColor: 'var(--card-skeleton-color-from)',
  },
  animated: {
    '::after': {
      content: '""',
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      backgroundImage:
        'linear-gradient(90deg, transparent, var(--card-skeleton-color-to), transparent)',
      animationName: shimmer,
      animationDuration: '1.5s',
      animationTimingFunction: 'ease-in-out',
      animationIterationCount: 'infinite',
    },
  },
  delayed: (ms: number) => ({
    opacity: 0,
    animationName: fadeIn,
    animationDuration: '200ms',
    animationFillMode: 'forwards',
    animationDelay: `${ms}ms`,
  }),
})

export interface SkeletonOwnProps extends KitOwnProps, Omit<LayoutProps, 'height'> {
  animated?: boolean
  /** Waits this many milliseconds before the skeleton fades in */
  delay?: number
}

export type SkeletonProps = SkeletonOwnProps &
  Omit<HTMLProps<HTMLDivElement>, 'as' | 'height' | 'ref'> & {ref?: Ref<HTMLDivElement>}

/** A grey placeholder for something that is loading, which shimmers when `animated`. */
export function Skeleton(props: SkeletonProps) {
  const {animated, delay, xstyle, className, style, ...others} = props
  const {layout, rest} = splitLayoutProps(others)
  const all: StyleXArg[] = [styles.skeleton]
  if (animated) all.push(styles.animated)
  if (delay) all.push(styles.delayed(delay))
  layoutStyles(layout, all)
  all.push(xstyle)
  return <div data-ui="Skeleton" {...rest} {...sx(all, className, style)} />
}

function textHeight(family: FontFamily, size: number): string {
  const read = (part: string): string =>
    primitiveTokens[`--sanity-font-${family}-${Math.round(size)}-${part}`] ?? '0px'
  return `calc(${read('line-height')} - ${read('ascender')} - ${read('descender')})`
}

const heights = stylex.create({
  height: (height: string) => ({height}),
})

export type TextSkeletonProps = Omit<SkeletonProps, 'children' | 'size'> & {
  size?: Responsive<number>
}

function textSkeleton(family: FontFamily, ui: string, props: TextSkeletonProps) {
  const {size = 2, xstyle, ...rest} = props
  const first = Array.isArray(size) ? (size[0] ?? 2) : size
  return (
    <Skeleton
      data-ui={ui}
      radius={1}
      {...rest}
      xstyle={[heights.height(textHeight(family, first)), xstyle] as StyleXStyles}
    />
  )
}

/** A `Skeleton` as tall as a line of `Text`. */
export function TextSkeleton(props: TextSkeletonProps) {
  return textSkeleton('text', 'TextSkeleton', props)
}

/** A `Skeleton` as tall as a line of `Label`. */
export function LabelSkeleton(props: TextSkeletonProps) {
  return textSkeleton('label', 'LabelSkeleton', props)
}

/** A `Skeleton` as tall as a line of `Heading`. */
export function HeadingSkeleton(props: TextSkeletonProps) {
  return textSkeleton('heading', 'HeadingSkeleton', props)
}

/** A `Skeleton` as tall as a line of `Code`. */
export function CodeSkeleton(props: TextSkeletonProps) {
  return textSkeleton('code', 'CodeSkeleton', props)
}
