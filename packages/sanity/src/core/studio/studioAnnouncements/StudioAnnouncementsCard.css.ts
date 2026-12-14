import {css, keyframes} from '#styled-system/css'

const sweep = keyframes({
  '0%': {backgroundPosition: '100%'},
  '100%': {backgroundPosition: '-100%'},
})

export const root = css({
  'position': 'relative',
  'cursor': 'pointer',
  // hide the close button until the card is hovered
  '& #close-floating-button': {
    opacity: 0,
    transition: 'opacity 0.2s',
  },
  '&:hover': {
    '& > [data-ui="whats-new-card"]': {
      '--card-bg-color': 'var(--sanity-color-selectable-default-hovered-bg)',
      'boxShadow': 'inset 0 0 2px 1px var(--card-skeleton-color-to)',
      'backgroundImage': `linear-gradient(
        to right,
        var(--card-bg-color),
        var(--card-bg-color),
        var(--sanity-color-selectable-default-enabled-bg),
        var(--card-bg-color),
        var(--card-bg-color),
        var(--card-bg-color)
      )`,
      'backgroundPosition': '100%',
      'backgroundSize': '200% 100%',
      'backgroundAttachment': 'fixed',
      'animationName': sweep,
      'animationTimingFunction': 'ease-in',
      'animationIterationCount': 'infinite',
      'animationDuration': '2000ms',
    },
    '& #close-floating-button': {
      'opacity': 1,
      'background': 'transparent',
      '&:hover': {
        transition: 'all 0.2s',
        boxShadow: '0 0 0 1px var(--sanity-color-selectable-default-hovered-border)',
      },
    },
  },
})

export const buttonRoot = css({
  zIndex: 1,
  position: 'absolute',
  top: '2px',
  right: '6px',
})
