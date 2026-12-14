import * as stylex from '@stylexjs/stylex'

import {StudioCard, type StudioCardProps} from '../../../../astryx'

export const imagePreviewStyles = stylex.create({
  ratioBox: {
    aspectRatio: 'var(--image-width) / var(--image-height)',
    maxHeight: 'min(calc(var(--image-height) * 1px), 30vh)',
    minHeight: '3.75rem',
    position: 'relative',
    width: '100%',
  },
  image: {
    display: 'block',
    height: '100%',
    objectFit: 'scale-down',
    objectPosition: 'center',
    width: '100%',
  },
  overlay: {
    backdropFilter: 'blur(10px)',
    backgroundColor: 'color-mix(in srgb, transparent, var(--card-bg-color) 80%)',
    bottom: 0,
    display: 'flex',
    justifyContent: 'flex-end',
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  errorIcon: {
    alignItems: 'center',
    display: 'flex',
    justifyContent: 'center',
  },
})

/**
 * A card that keeps the aspect ratio of the image the nearest `--image-width` and `--image-height`
 * describe, and stays between a minimum height and 30% of the viewport.
 */
export function RatioBox(props: Omit<StudioCardProps, 'xstyle'>) {
  return <StudioCard {...props} xstyle={imagePreviewStyles.ratioBox} />
}

/** Covers a preview with a blurred layer of the card's colour. */
export function Overlay(props: Omit<StudioCardProps, 'xstyle'>) {
  return <StudioCard {...props} xstyle={imagePreviewStyles.overlay} />
}
