import {css} from '#styled-system/css'

const SCROLLBAR_SIZE = '12px'
const SCROLLBAR_BORDER_SIZE = '4px'

/**
 * Set on the document root by `GlobalStyle`, so that every rule below applies to the whole page
 * and stops applying when the Studio unmounts.
 */
export const globalStyle = css({
  'backgroundColor': 'var(--sanity-color-surface-default-bg)',

  '& ::-webkit-resizer': {
    backgroundImage: 'var(--sanity-resizer-image)',
    backgroundRepeat: 'no-repeat',
    backgroundPosition: 'bottom right',
  },

  '& ::-webkit-scrollbar': {
    width: SCROLLBAR_SIZE,
    height: SCROLLBAR_SIZE,
  },

  '& ::-webkit-scrollbar-corner': {
    backgroundColor: 'transparent',
  },

  '& ::-webkit-scrollbar-thumb': {
    backgroundClip: 'content-box',
    backgroundColor: 'var(--card-border-color)',
    border: `${SCROLLBAR_BORDER_SIZE} solid transparent`,
  },

  '& ::-webkit-scrollbar-thumb:hover': {
    backgroundColor: 'var(--card-muted-fg-color)',
  },

  '& ::-webkit-scrollbar-track': {
    background: 'transparent',
  },

  '& *::selection': {
    backgroundColor: 'color-mix(in srgb, var(--sanity-color-focus-ring) 30%, transparent)',
  },

  '& body': {
    scrollbarGutter: 'stable',
  },

  '& #sanity': {
    fontFamily: 'var(--sui-sans)',
  },

  '& b, & strong': {
    fontWeight: 'var(--sui-medium)',
  },
})
