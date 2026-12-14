import {css} from '#styled-system/css'

// A resize handle icon, for browsers that support `::-webkit-resizer`. A data URI cannot read a
// custom property, so the icon is a mask and the colour a background.
const resizeHandle = `url("data:image/svg+xml,%3Csvg width='9' height='9' viewBox='0 0 9 9' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 8L8 1' stroke='black' stroke-linecap='round'/%3E%3Cpath d='M5 8L8 5' stroke='black' stroke-linecap='round'/%3E%3C/svg%3E%0A")`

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
    backgroundColor: 'var(--card-icon-color, {colors.surface.default.icon})',
    maskImage: resizeHandle,
    maskRepeat: 'no-repeat',
    maskPosition: 'bottom right',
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
