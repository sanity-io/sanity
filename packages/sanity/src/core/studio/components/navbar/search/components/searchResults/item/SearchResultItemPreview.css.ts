import {css} from '#styled-system/css'

/**
 * Temporary workaround: force all nested boxes on iOS to use `background-attachment: scroll`
 * to allow <Skeleton> components to render correctly within virtual lists.
 */
export const searchResultItemPreviewBox = css({
  '@supports (-webkit-overflow-scrolling: touch)': {
    '& * [data-ui="Box"]': {
      backgroundAttachment: 'scroll',
    },
  },
})
