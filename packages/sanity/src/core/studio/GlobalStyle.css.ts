import {css} from '#styled-system/css'

// The two diagonal strokes of the resize handle, for browsers that support `::-webkit-resizer`. A
// data URI cannot read a custom property and `::-webkit-resizer` does not take a mask, so the
// strokes are gradients that read the icon colour. The long one runs corner to corner of a 9px box,
// the short one is a 3px box 1px in from the corner: the 9px icon of the handle in v4.
const resizeColor = 'var(--card-icon-color, {colors.surface.default.icon})'
const resizeStroke = `linear-gradient(to bottom right, transparent calc(50% - 0.5px), ${resizeColor} calc(50% - 0.5px), ${resizeColor} calc(50% + 0.5px), transparent calc(50% + 0.5px))`

const scrollbarThumb = 'var(--card-border-color, {colors.surface.default.border})'
const scrollbarThumbHover = 'var(--card-muted-fg-color, {colors.surface.default.muted-fg})'

/**
 * `color-scheme` of the scheme the studio is showing, for the `<html>` element: its scrollbars
 * and `light-dark()` follow a scheme the workspace forces, not only the one the user prefers.
 */
export const documentScheme = {
  light: css({'&[data-scheme=light]': {colorScheme: 'light'}}),
  dark: css({'&[data-scheme=dark]': {colorScheme: 'dark'}}),
}

/** The class list for `<html>`, which carries every document-wide rule of the studio */
export const globalStyle = css({
  'backgroundColor': '{colors.surface.default.bg}',

  '& ::-webkit-resizer': {
    backgroundImage: `${resizeStroke}, ${resizeStroke}`,
    backgroundSize: '3px 3px, 9px 9px',
    backgroundPosition: 'right 1px bottom 1px, right bottom',
    backgroundRepeat: 'no-repeat',
  },

  '&::-webkit-scrollbar, & ::-webkit-scrollbar': {
    width: '12px',
    height: '12px',
  },

  '&::-webkit-scrollbar-corner, & ::-webkit-scrollbar-corner': {
    backgroundColor: 'transparent',
  },

  '&::-webkit-scrollbar-thumb, & ::-webkit-scrollbar-thumb': {
    backgroundClip: 'content-box',
    backgroundColor: scrollbarThumb,
    border: '4px solid transparent',
  },

  '&::-webkit-scrollbar-thumb:hover, & ::-webkit-scrollbar-thumb:hover': {
    backgroundColor: scrollbarThumbHover,
  },

  '&::-webkit-scrollbar-track, & ::-webkit-scrollbar-track': {
    background: 'transparent',
  },

  '&::selection, & *::selection': {
    backgroundColor: 'color-mix(in srgb, {colors.focus-ring} 30%, transparent)',
  },

  '& body': {
    scrollbarGutter: 'stable',
  },

  '& #sanity': {
    fontFamily: '{fonts.sans}',
  },

  '& b, & strong': {
    fontWeight: '{fontWeights.text.medium}',
  },
})
