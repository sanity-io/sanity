import {css} from '#styled-system/css'

const yellow = (light: number, dark: number) =>
  `light-dark(var(--sanity-palette-yellow-${light}), var(--sanity-palette-yellow-${dark}))`

/**
 * The highlight of text a comment is attached to. The states are set by the `data-*` attributes
 * of `CommentInlineHighlightSpan`; the colours are the comment highlight hue of the shared theme.
 */
export const highlightSpan = css({
  'boxSizing': 'border-box',
  'transition': 'background-color 100ms ease, border-color 100ms ease',

  // Make sure that child elements appropriately blend with the background of the highlight span
  '& *': {
    mixBlendMode: 'multiply',
  },
  '&[data-color-scheme="dark"] *': {
    mixBlendMode: 'screen',
  },

  // Colours used when a comment is added
  '&[data-inline-comment-state="added"][data-inline-comment-nested="false"]': {
    backgroundColor: yellow(100, 800),
    borderBottom: `2px solid ${yellow(300, 700)}`,
  },

  // Colours used when a comment is added and it is a nested comment
  '&[data-inline-comment-state="added"][data-inline-comment-nested="true"]': {
    backgroundColor: yellow(200, 700),
    borderBottom: `2px solid ${yellow(400, 600)}`,
  },

  '&[data-inline-comment-state="added"][data-inline-comment-nested="false"][data-hovered="true"]': {
    backgroundColor: yellow(200, 700),
    borderBottom: `2px solid ${yellow(400, 600)}`,
  },

  // Colours used when a comment is being authored. For now, the same as when a comment is added.
  '&[data-inline-comment-state="authoring"]': {
    backgroundColor: yellow(100, 800),
    borderBottom: `2px solid ${yellow(300, 700)}`,
  },
})
