import {primitives} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import {type Path} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {type ComponentProps} from 'react'

import {Card, type LayerContextValue} from '../../../kit'
import {pathToAnchorIdent} from '../../form/utils/pathToAnchorIdent'

const ANCHOR_PATH = '--divergence-overlay-anchor'
const LAYER_Z_INDEX = '--divergence-overlay-z-index'
const ANCHORED = '@supports (position-anchor: --anchor)'

const styles = stylex.create({
  overlay: {
    inlineSize: {
      default: '100%',
      [ANCHORED]: `calc(anchor-size(inline) + ${primitives['--sanity-space-5']})`,
    },
    marginBlockStart: primitives['--sanity-space-3'],
    position: {
      default: null,
      [ANCHORED]: 'fixed',
    },
    positionAnchor: {
      default: null,
      [ANCHORED]: `var(${ANCHOR_PATH})`,
    },
    positionArea: {
      default: null,
      [ANCHORED]: 'block-end span-all',
    },
    positionTryFallbacks: {
      default: null,
      [ANCHORED]: 'flip-block',
    },
    zIndex: {
      default: null,
      [ANCHORED]: `var(${LAYER_Z_INDEX})`,
    },
  },
})

type DivergenceOverlayProps = ComponentProps<typeof Card> & {
  /** The path of the input the overlay opens under. */
  path: Path
  layer: LayerContextValue
}

/**
 * The detail of a divergence, anchored under the input it belongs to where the browser supports
 * anchor positioning, and in the flow of the field otherwise.
 *
 * @internal
 */
export function DivergenceOverlay(props: DivergenceOverlayProps) {
  const {path, layer, style, xstyle, ...rest} = props

  return (
    <Card
      {...rest}
      style={{
        [ANCHOR_PATH]: pathToAnchorIdent('input', path),
        [LAYER_Z_INDEX]: layer.zIndex,
        ...style,
      }}
      xstyle={[styles.overlay, xstyle]}
    />
  )
}
