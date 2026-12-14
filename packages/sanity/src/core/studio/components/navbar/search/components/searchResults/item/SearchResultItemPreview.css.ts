import {css} from '#styled-system/css'

/**
 * Temporary workaround: force all nested boxes on iOS to use `background-attachment: scroll`
 * to allow skeletons to render correctly within virtual lists.
 */
export const searchResultItemPreviewBox = css({
  '@supports (-webkit-overflow-scrolling: touch)': {
    '& [data-ui="Box"], & [data-ui="Skeleton"]': {
      backgroundAttachment: 'scroll',
    },
  },
})
