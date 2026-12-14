import {css} from '#styled-system/css'

export const centeredContainer = css({
  '&&': {
    minHeight: '100vh',
    boxSizing: 'border-box',
  },
})

export const contentWrapper = css({
  '&&': {
    width: '100%',
    maxWidth: '520px',
  },
})

export const helpLink = css({
  'color': 'var(--card-link-fg-color)',
  'textDecoration': 'none',
  'display': 'inline-flex',
  'alignItems': 'center',
  'gap': '0.25em',
  '&:hover': {
    textDecoration: 'underline',
  },
})

// Inline monospace for config-key names mentioned in prose (e.g. `projectId`). A plain <code>
// flows inline with text, unlike the kit's <Code>, which renders a block-level <pre> that breaks
// onto its own line.
export const inlineCode = css({
  fontFamily: 'var(--card-code-family, monospace)',
  fontSize: '0.9em',
  background: 'var(--card-code-bg-color)',
  color: 'var(--card-code-fg-color)',
  padding: '0.1em 0.35em',
  borderRadius: '3px',
})
