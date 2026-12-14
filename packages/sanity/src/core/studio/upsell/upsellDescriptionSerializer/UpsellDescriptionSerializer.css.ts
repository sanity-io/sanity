import {css} from '#styled-system/css'

export const divider = css({
  height: '1px',
  background: 'var(--card-border-color)',
  width: '100%',
})

export const serializerContainer = css({
  // Remove margin top of first element
  '&& > div:first-child': {
    marginTop: 0,
  },
  // Remove margin bottom to last box.
  '&& > [data-ui="Box"]:last-child': {
    marginBottom: 0,
  },
})

export const accentSpan = css({
  '&&': {
    'color': 'var(--card-accent-fg-color)',
    '--card-icon-color': 'var(--card-accent-fg-color)',
  },
})

export const semiboldSpan = css({
  fontWeight: 'var(--sui-semibold)',
})

/** Forces the icon to leave the necessary space to the right or left it has surrounding text */
export const inlineIconNoMarginLeft = css({
  '&&[data-sanity-icon]': {marginLeft: 0},
})

export const inlineIconNoMarginRight = css({
  '&&[data-sanity-icon]': {marginRight: 0},
})

export const link = css({
  '&&': {
    fontWeight: 600,
    color: 'var(--card-link-fg-color)',
  },
})

export const linkTextColor = css({
  '&&&': {color: 'var(--card-muted-fg-color)'},
})

export const dynamicIconContainer = css({
  '&&': {
    display: 'inline',
    fontSize: 'calc(21 / 16 * 1rem)',
    minWidth: 'calc(21 / 16 * 1rem - 0.375rem)',
    lineHeight: 0,
  },
  '&& > svg': {
    'height': '1em',
    'width': '1em',
    'display': 'inline',
    'fontSize': '1em',
    'margin': '-0.375rem',
    '& [stroke]': {
      stroke: 'currentColor',
    },
  },
})

export const dynamicIconContainerInline = css({
  '&&': {display: 'inline-block'},
})

export const image = css({
  objectFit: 'cover',
  width: '100%',
  borderRadius: 'var(--sui-radius-3)',
})

export const listItem = css({
  '&&': {display: 'list-item', padding: '0.5rem 0'},
})
