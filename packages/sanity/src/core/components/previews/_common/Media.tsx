import {Text} from '@sanity/ui'
import {clsx} from 'clsx'
import {type ComponentType, type CSSProperties, isValidElement, type ReactNode} from 'react'
import {isValidElementType} from 'react-is'

import {rem} from '../../../../ui-components/hooks/units'
import {PREVIEW_SIZES} from '../constants'
import {type PreviewLayoutKey, type PreviewMediaDimensions, type PreviewProps} from '../types'
import {mediaWrapper} from './Media.css'

export interface MediaProps {
  border?: boolean
  dimensions: PreviewMediaDimensions
  layout: PreviewLayoutKey
  media: PreviewProps['media']
  radius?: number
  responsive?: boolean
  styles?: {
    media?: string
    mediaString?: string
  }
}

export function Media(props: MediaProps) {
  const {border = true, dimensions, layout, media, radius = 1, responsive = false, styles} = props

  const width = dimensions.width || 0
  // The frame is square: its height follows the width, as it always has
  const style: CSSProperties = {
    '--media-width': responsive ? '100%' : rem(width),
    '--media-height': responsive ? '100%' : rem(width),
    '--media-min-width': responsive ? undefined : rem(width),
    '--media-radius': `var(--sui-radius-${radius})`,
    '--media-icon-size': PREVIEW_SIZES[layout].icon,
  }

  return (
    <span className={clsx(mediaWrapper, styles?.media)} data-testid="Media" style={style}>
      {renderMedia({dimensions, layout, media})}
      {border && <span data-border />}
    </span>
  )
}

function renderMedia(props: {
  dimensions: PreviewMediaDimensions
  layout: PreviewLayoutKey
  media: PreviewProps['media']
  styles?: {
    media?: string
    mediaString?: string
  }
}): ReactNode {
  const {dimensions, layout, media, styles} = props

  if (typeof media === 'string') {
    return (
      <Text
        as="span"
        className={styles?.mediaString}
        size={1}
        trim={true}
        style={{color: 'var(--card-fg-color)'}}
      >
        {media}
      </Text>
    )
  }

  if (isValidElementType(media)) {
    const MediaComponent = media as ComponentType<{
      dimensions: PreviewMediaDimensions
      layout: PreviewLayoutKey
    }>
    return <MediaComponent dimensions={dimensions} layout={layout} />
  }

  if (isValidElement(media)) {
    return media
  }

  return null
}
