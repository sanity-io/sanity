import {type CSSProperties} from 'react'

import {SPACE_VARS} from '../../../../astryx/card/responsive'

/** Padding as `@sanity/ui` 4 spacing indices (0 to 9). A single side wins over `paddingX`/`paddingY`. */
export interface BlockPadding {
  paddingX?: number
  paddingY?: number
  paddingTop?: number
  paddingRight?: number
  paddingBottom?: number
  paddingLeft?: number
}

/** The CSS padding of a spacing-index padding. */
export function paddingStyle(padding: BlockPadding): CSSProperties {
  const {paddingX, paddingY, paddingTop, paddingRight, paddingBottom, paddingLeft} = padding
  const side = (specific: number | undefined, axis: number | undefined) => {
    const index = specific ?? axis
    return index === undefined ? undefined : SPACE_VARS[index]
  }

  return {
    paddingTop: side(paddingTop, paddingY),
    paddingRight: side(paddingRight, paddingX),
    paddingBottom: side(paddingBottom, paddingY),
    paddingLeft: side(paddingLeft, paddingX),
  }
}
