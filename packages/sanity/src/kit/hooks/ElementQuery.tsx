import {useCallback, useState, type ElementType, type HTMLProps} from 'react'

import {themeValues} from './theme.values'
import {useElementSize} from './useElementSize'

export interface ElementQueryProps extends Omit<HTMLProps<HTMLDivElement>, 'as' | 'media' | 'ref'> {
  as?: ElementType
  /** The widths to query, in px. The theme's `media` when omitted */
  media?: readonly number[]
  ref?: HTMLProps<HTMLDivElement>['ref']
}

/**
 * Sets `data-eq-min` to the indexes of the widths the element is at least as wide as, and
 * `data-eq-max` to the indexes of the ones it is narrower than, so CSS can query the element's own
 * width: `[data-eq-min~='2']` and `[data-eq-max~='0']`.
 */
export function ElementQuery(props: ElementQueryProps) {
  const {as, media = themeValues.media, ref, ...rest} = props
  const [element, setElement] = useState<HTMLElement | null>(null)
  const size = useElementSize(element)
  const width = size?.border.width
  const min: number[] = []
  const max: number[] = []
  if (width !== undefined) {
    media.forEach((breakpoint, index) => {
      if (width >= breakpoint) min.push(index)
      else max.push(index)
    })
  }

  const setRef = useCallback(
    (node: HTMLDivElement | null) => {
      setElement(node)
      if (typeof ref === 'function') ref(node)
      else if (ref) ref.current = node
    },
    [ref],
  )

  const Component = as ?? 'div'
  return (
    <Component
      data-ui="ElementQuery"
      {...rest}
      ref={setRef}
      data-eq-min={min.join(' ')}
      data-eq-max={max.join(' ')}
    />
  )
}
