import {type ComponentType} from 'react'

const SCROLLBAR_SIZE = 12 // px
const SCROLLBAR_BORDER_SIZE = 4 // px

/**
 * Rules that no component owns, in plain CSS because StyleX cannot write global selectors.
 * Astryx's reset does not cover them: the WebKit scrollbar and resizer, the selection colour, the
 * document background, the root font and the weight of bold text. Colours and the font are the
 * shared theme's tokens, so they follow the scheme without a re-render.
 *
 * The resize handle is two diagonal lines drawn with gradients (it was an SVG data URI), because a
 * data URI cannot read a custom property.
 */
const GLOBAL_CSS = `
::-webkit-resizer {
  background-image:
    linear-gradient(
      135deg,
      transparent calc(50% - 0.5px),
      var(--sanity-color-surface-default-icon) calc(50% - 0.5px),
      var(--sanity-color-surface-default-icon) calc(50% + 0.5px),
      transparent calc(50% + 0.5px)
    ),
    linear-gradient(
      135deg,
      transparent calc(72.2% - 0.5px),
      var(--sanity-color-surface-default-icon) calc(72.2% - 0.5px),
      var(--sanity-color-surface-default-icon) calc(72.2% + 0.5px),
      transparent calc(72.2% + 0.5px)
    );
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
  background-color: var(--card-border-color, var(--sanity-color-surface-default-border));
  border: ${SCROLLBAR_BORDER_SIZE}px solid transparent;
}

::-webkit-scrollbar-thumb:hover {
  background-color: var(--card-muted-fg-color, var(--sanity-color-surface-default-muted-fg));
}

::-webkit-scrollbar-track {
  background: transparent;
}

*::selection {
  background-color: color-mix(in srgb, var(--sanity-color-focus-ring) 30%, transparent);
}

html {
  background-color: var(--sanity-color-surface-default-bg);
}

body {
  scrollbar-gutter: stable;
}

#sanity {
  font-family: var(--sanity-font-family-sans);
}

b {
  font-weight: var(--sanity-font-text-weight-medium);
}

strong {
  font-weight: var(--sanity-font-text-weight-medium);
}
`

export const GlobalStyle: ComponentType = () => <style>{GLOBAL_CSS}</style>
