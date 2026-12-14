import {primitives, semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import {type ComponentType} from 'react'

const SCROLLBAR_SIZE = 12 // px
const SCROLLBAR_BORDER_SIZE = 4 // px

// The resize handle is drawn with gradients, as a data URI image cannot read the theme's
// `light-dark()` colours. Two diagonal strokes, the shorter one nearer the corner.
const RESIZE_HANDLE_IMAGE = `linear-gradient(
  135deg,
  transparent calc(50% - 0.5px),
  ${semantic['--sanity-color-surface-default-icon']} calc(50% - 0.5px),
  ${semantic['--sanity-color-surface-default-icon']} calc(50% + 0.5px),
  transparent calc(50% + 0.5px),
  transparent calc(50% + 2.33px),
  ${semantic['--sanity-color-surface-default-icon']} calc(50% + 2.33px),
  ${semantic['--sanity-color-surface-default-icon']} calc(50% + 3.33px),
  transparent calc(50% + 3.33px)
)`

const GLOBAL_STYLE = `
  ::-webkit-resizer {
    background-image: ${RESIZE_HANDLE_IMAGE};
    background-repeat: no-repeat;
    background-position: bottom right;
    background-size: 9px 9px;
  }

  ::-webkit-scrollbar {
    width: ${SCROLLBAR_SIZE}px;
    height: ${SCROLLBAR_SIZE}px;
  }

  ::-webkit-scrollbar-corner {
    background-color: transparent;
  }

  ::-webkit-scrollbar-thumb {
    background-clip: content-box;
    background-color: var(--card-border-color, ${semantic['--sanity-color-surface-default-border']});
    border: ${SCROLLBAR_BORDER_SIZE}px solid transparent;
  }

  ::-webkit-scrollbar-thumb:hover {
    background-color: var(--card-muted-fg-color, ${semantic['--sanity-color-surface-default-muted-fg']});
  }

  ::-webkit-scrollbar-track {
    background: transparent;
  }

  *::selection {
    background-color: color-mix(in srgb, ${semantic['--sanity-color-focus-ring']} 30%, transparent);
  }

  html {
    background-color: ${semantic['--sanity-color-surface-default-bg']};
  }

  body {
    scrollbar-gutter: stable;
  }

  #sanity {
    font-family: ${primitives['--sanity-font-family-sans']};
  }

  b {
    font-weight: ${primitives['--sanity-font-text-weight-medium']};
  }

  strong {
    font-weight: ${primitives['--sanity-font-text-weight-medium']};
  }
`

export const GlobalStyle: ComponentType = () => {
  return (
    <style href="sanity-studio-global-style" precedence="default">
      {GLOBAL_STYLE}
    </style>
  )
}
