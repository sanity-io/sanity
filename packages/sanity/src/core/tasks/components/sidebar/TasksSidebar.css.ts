import {css, keyframes} from '#styled-system/css'

const fadeIn = keyframes({
  from: {opacity: 0},
  to: {opacity: 1},
})

export const rootCard = css({
  // Set by `TasksStudioActiveToolLayout` unless the sidebar was already open when it mounted
  '[data-tasks-sidebar-fade-in] &': {
    animation: `${fadeIn} 0.2s ease-out`,
  },
})

export const headerStack = css({
  borderBottom: '1px solid var(--card-border-color)',
})

export const contentFlex = css({
  // The ui5 Flex also gets `overflow="auto"` (`.sui-overflow-auto`, (0,1,0), in the static
  // ui5 sheet); the styled() wrapper only won that tie by injection order, so add a second class.
  '&&': {
    overflowY: 'scroll',
    overflowX: 'hidden',
  },
})
