import {css} from '#styled-system/css'

/** Set inline by `MediaCard`, in percent */
export const ratioVar = '--block-image-preview-ratio'

// 2.0625rem is `PREVIEW_SIZES.block.media.height` (33px) in rem
export const headerFlex = css({
  height: '2.0625rem',
  whiteSpace: 'nowrap',
  position: 'relative',
  zIndex: 1,
})

export const mediaCard = css({
  'overflow': 'hidden',
  'position': 'relative',
  'paddingBottom': 'calc(var(--block-image-preview-ratio) * 1%)',

  '& > span': {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
})

export const rootBox = css({
  borderRadius: '{radii.1}',
})
