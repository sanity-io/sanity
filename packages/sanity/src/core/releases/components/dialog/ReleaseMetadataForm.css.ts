import {css} from '#styled-system/css'

/**
 * Title and Description use the dialog gap. The gutter is off for these rows (see
 * SuppressFormRowGutter), so the stack only has to match that gap. A field header already pads its
 * label by space 2, so that pad counts as part of it.
 */
export const metadataFormAlign = css({
  'marginBlockStart': 'calc({spacing.2} * -1)',
  '& > [data-ui="VStack"]': {
    gap: 'calc({spacing.5} - {spacing.2})',
  },
})
