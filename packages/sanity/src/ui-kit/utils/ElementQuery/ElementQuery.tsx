import {type ComponentProps, useImperativeHandle, useLayoutEffect, useRef} from 'react'

import {kitScales} from '../../theme/tokens'

/**
 * Props of {@link ElementQuery}.
 * @public
 */
export interface ElementQueryProps extends Omit<ComponentProps<'div'>, 'as'> {
  /** Breakpoints in px. Defaults to the theme's `media` breakpoints. */
  media?: readonly number[]
}

function findMaxBreakpoints(media: readonly number[], width: number): number[] {
  const ret: number[] = []
  for (let i = 0; i < media.length; i += 1) {
    if (media[i] > width) ret.push(i)
  }
  return ret
}

function findMinBreakpoints(media: readonly number[], width: number): number[] {
  const ret: number[] = []
  for (let i = 0; i < media.length; i += 1) {
    if (media[i] <= width) ret.push(i)
  }
  return ret
}

function setBreakpointAttribute(element: HTMLElement, name: string, indices: number[]): void {
  const value = indices.length ? indices.join(' ') : null
  if (element.getAttribute(name) === value) return
  if (value === null) element.removeAttribute(name)
  else element.setAttribute(name, value)
}

/**
 * A `div` that reports its own width, not the viewport's, as breakpoints: `data-eq-min` lists the
 * breakpoint indices the width has reached (`~=` selects one), `data-eq-max` the ones it is still
 * below. Style against them with attribute selectors, e.g. `&[data-eq-min~='2']`.
 *
 * @public
 */
export function ElementQuery(props: ElementQueryProps) {
  const {children, media = kitScales.media, ref: forwardedRef, ...restProps} = props
  const ref = useRef<HTMLDivElement | null>(null)

  useLayoutEffect(() => {
    const element = ref.current
    if (!element) return undefined

    const observer = new ResizeObserver(([entry]) => {
      const width = entry.borderBoxSize[0].inlineSize
      setBreakpointAttribute(element, 'data-eq-max', findMaxBreakpoints(media, width))
      setBreakpointAttribute(element, 'data-eq-min', findMinBreakpoints(media, width))
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [media])

  useImperativeHandle(forwardedRef, () => ref.current!, [])

  return (
    <div
      data-ui="ElementQuery"
      {...restProps}
      data-eq-max={undefined}
      data-eq-min={undefined}
      ref={ref}
    >
      {children}
    </div>
  )
}
