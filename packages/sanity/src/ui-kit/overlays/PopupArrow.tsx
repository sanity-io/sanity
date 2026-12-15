import {type CSSProperties} from 'react'

import {arrowFill} from './popup.css'

/**
 * The triangle of a popup's arrow. The popup's `Arrow` part positions and rotates it, and sets
 * `--kit-arrow-width` and `--kit-arrow-height` through `arrowStyle`.
 */
export function PopupArrowGraphic(props: {width: number; height: number}) {
  const {width, height} = props
  return (
    <svg aria-hidden="true" width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <path className={arrowFill} d={`M 0 0 L ${width / 2} ${height} L ${width} 0`} />
    </svg>
  )
}

export function arrowStyle(width: number, height: number): CSSProperties {
  return {
    '--kit-arrow-width': `${width}px`,
    '--kit-arrow-height': `${height}px`,
  } as CSSProperties
}
