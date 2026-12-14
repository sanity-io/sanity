import {css} from '#styled-system/css'

export const rootSpan = css({
  display: 'inline-flex',
  alignItems: 'center',
  verticalAlign: 'top',
  height: 'calc(1em - 1px)',
  maxWidth: '100%',
})

export const mediaSpan = css({
  'position': 'relative',
  'display': 'inline-block',
  'width': 'calc(1em - 1px)',
  'height': 'calc(1em - 1px)',
  'minWidth': 'calc(1em - 1px)',

  '& img': {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    borderRadius: 'var(--sui-radius-1)',
  },

  '& img + span': {
    position: 'absolute',
    left: 0,
    top: 0,
    right: 0,
    bottom: 0,
    boxShadow: 'inset 0 0 0 1px var(--card-fg-color)',
    opacity: 0.2,
    borderRadius: 'var(--sui-radius-1)',
  },

  '& svg': {
    'display': 'block',
    'fontSize': 'calc(14 / 16 * 1em)',
    'margin': '1px 0',

    '&[data-sanity-icon]': {
      fontSize: 'calc(18 / 16 * 1em)',
      margin: 'calc(1px + (2 / 18 * -1em)) 0',
    },
  },
})

export const textSpan = css({
  '&&': {
    fontSize: 'calc(13 / 16 * 1em)',
    fontWeight: 'var(--sui-medium)',
    boxSizing: 'border-box',
    display: 'inline-block',
    verticalAlign: 'top',
    lineHeight: 'calc(19 / 13)',
    paddingLeft: '0.5em',
    paddingRight: 'calc(0.5em - 2px)',
    minWidth: 0,
    color: 'var(--card-fg-color)',
  },
})
