import {type Path} from '@sanity/types'
import {Box} from '@sanity/ui'
import {clsx} from 'clsx'
import {type CSSProperties, type ComponentProps} from 'react'
import {type LayerContextValue} from 'sanity/_singletons'

import {pathToAnchorIdent} from '../../form/utils/pathToAnchorIdent'
import {divergenceOverlay} from './DivergenceOverlay.css'

type Props = Omit<ComponentProps<typeof Box>, 'as'> & {
  $path: Path
  $layer: LayerContextValue
}

/**
 * @internal
 */
export function DivergenceOverlay({$path, $layer, className, style, ...props}: Props) {
  return (
    <Box
      tone="default"
      {...props}
      className={clsx(divergenceOverlay, className)}
      style={
        {
          '--divergence-anchor': pathToAnchorIdent('input', $path),
          '--divergence-z-index': $layer.zIndex,
          ...style,
        } as CSSProperties
      }
    />
  )
}
