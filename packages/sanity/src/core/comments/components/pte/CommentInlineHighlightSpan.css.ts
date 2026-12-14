import {css} from '#styled-system/css'

// `COMMENTS_HIGHLIGHT_HUE_KEY` is 'yellow'
export const highlightSpan = css({
  'boxSizing': 'border-box',
  'transition': 'background-color 100ms ease, border-color 100ms ease',

  // Make sure that child elements appropriately blend with the
  // background of the highlight span
  '& *': {
    mixBlendMode: 'multiply',
  },
  '_dark': {
    '& *': {mixBlendMode: 'screen'},
  },

  // Colors used when a comment is added, and when it is being authored (for now the same)
  '&[data-inline-comment-state="added"][data-inline-comment-nested="false"], &[data-inline-comment-state="authoring"]':
    {
      backgroundColor: '{colors.palette.yellow.100}',
      borderBottom: '2px solid {colors.palette.yellow.300}',
      _dark: {
        backgroundColor: '{colors.palette.yellow.800}',
        borderBottom: '2px solid {colors.palette.yellow.700}',
      },
    },

  // Colors used when a comment is added and it is a nested comment
  '&[data-inline-comment-state="added"][data-inline-comment-nested="true"]': {
    backgroundColor: '{colors.palette.yellow.200}',
    borderBottom: '2px solid {colors.palette.yellow.400}',
    _dark: {
      backgroundColor: '{colors.palette.yellow.700}',
      borderBottom: '2px solid {colors.palette.yellow.600}',
    },
  },

  '&[data-inline-comment-state="added"][data-inline-comment-nested="false"][data-hovered="true"]': {
    backgroundColor: '{colors.palette.yellow.200}',
    borderBottom: '2px solid {colors.palette.yellow.400}',
    _dark: {
      backgroundColor: '{colors.palette.yellow.700}',
      borderBottom: '2px solid {colors.palette.yellow.600}',
    },
  },
})
