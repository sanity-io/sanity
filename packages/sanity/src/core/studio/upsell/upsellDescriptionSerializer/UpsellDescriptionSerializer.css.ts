import {css} from '#styled-system/css'

export const divider = css({
  height: '1px',
  background: 'var(--card-border-color)',
  width: '100%',
})

export const serializerContainer = css({
  // Remove margin top of first element
  '& > div:first-child': {
    marginTop: 0,
  },
  // Remove margin bottom to last box
  '& > [data-ui="Box"]:last-child': {
    marginBottom: 0,
  },
})

export const accentSpan = css({
  '--card-icon-color': 'var(--card-accent-fg-color)',
  'color': 'var(--card-accent-fg-color)',
})

export const semiboldSpan = css({
  fontWeight: '{fontWeights.text.semibold}',
})

// Forces the icon to leave the necessary space to the right or left it has surrounding text
export const inlineIcon = css({
  '&[data-sanity-icon][data-has-text-left]': {
    marginLeft: 0,
  },
  '&[data-sanity-icon][data-has-text-right]': {
    marginRight: 0,
  },
})

export const link = css({
  'fontWeight': 600,
  '&&[data-use-text-color]': {
    color: 'var(--card-muted-fg-color)',
  },
})

export const dynamicIconContainer = css({
  '&&': {
    display: 'inline',
    fontSize: 'calc(21 / 16 * 1rem)',
    minWidth: 'calc(21 / 16 * 1rem - 0.375rem)',
    lineHeight: 0,
  },
  '&&[data-inline]': {
    display: 'inline-block',
  },
  '&& > svg': {
    height: '1em',
    width: '1em',
    display: 'inline',
    fontSize: '1em',
    margin: '-0.375rem',
  },
  '&& > svg *[stroke]': {
    stroke: 'currentColor',
  },
})

export const image = css({
  objectFit: 'cover',
  width: '100%',
  borderRadius: '{radii.3}',
})
