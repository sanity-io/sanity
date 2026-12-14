import {type Path} from '@sanity/types'
import {clsx} from 'clsx'
import {type CSSProperties} from 'react'

import {Card, type CardProps, type LayerContextValue} from '../../../ui-kit'
import {pathToAnchorIdent} from '../../form/utils/pathToAnchorIdent'
import {anchorVar, divergenceOverlay, zIndexVar} from './DivergenceOverlay.css'

type Props = CardProps & {
  $path: Path
  $layer: LayerContextValue
}

/**
 * @internal
 */
export function DivergenceOverlay(props: Props) {
  const {$path, $layer, className, style, ...rest} = props

  return (
    <Card
      {...rest}
      className={clsx(divergenceOverlay, className)}
      style={
        {
          ...style,
          [anchorVar]: pathToAnchorIdent('input', $path),
          [zIndexVar]: $layer.zIndex,
        } as CSSProperties
      }
    />
  )
}
