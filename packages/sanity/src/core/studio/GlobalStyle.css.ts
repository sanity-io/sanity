import {css} from '#styled-system/css'

export const studioStyleScope = css({
  '& *::-webkit-scrollbar': {
    width: '12px',
    height: '12px',
  },
  '& *::-webkit-scrollbar-corner': {
    backgroundColor: 'transparent',
  },
  '& *::-webkit-scrollbar-thumb': {
    backgroundClip: 'content-box',
    backgroundColor: 'var(--card-border-color)',
    border: '4px solid transparent',
  },
  '& *::-webkit-scrollbar-thumb:hover': {
    backgroundColor: 'var(--card-muted-fg-color)',
  },
  '& *::-webkit-scrollbar-track': {
    background: 'transparent',
  },
  '& *::selection': {
    backgroundColor: 'color-mix(in srgb, var(--card-focus-ring-color) 30%, transparent)',
  },
  '& b': {
    fontWeight: 'var(--sui-medium)',
  },
  '& strong': {
    fontWeight: 'var(--sui-medium)',
  },
})
