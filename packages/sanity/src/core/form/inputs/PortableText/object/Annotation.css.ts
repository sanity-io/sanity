import {css} from '#styled-system/css'

const base = css.raw({
  'textDecoration': 'none',
  'display': 'inline',

  '&[data-custom-markers]': {
    backgroundColor:
      'light-dark(var(--sanity-palette-purple-50), var(--sanity-palette-purple-950))',
  },

  '&[data-warning]': {
    backgroundColor: 'var(--sanity-color-ghost-caution-hovered-bg)',
  },

  '&[data-error]': {
    backgroundColor: 'var(--sanity-color-ghost-critical-hovered-bg)',
  },
})

/**
 * The text an annotation covers, painted like the selectable row of its tone (a link is primary,
 * and validation raises it to caution or critical). Each tone is spelled out, so the calls stay
 * statically extractable.
 */
export const annotation = {
  default: css(base, {
    'backgroundColor': 'var(--sanity-color-selectable-default-enabled-bg)',
    'borderBottom': '1px dashed var(--sanity-color-selectable-default-enabled-fg)',
    'color': 'var(--sanity-color-selectable-default-enabled-fg)',

    '&[data-link]': {
      borderBottom: '1px solid var(--sanity-color-selectable-default-enabled-fg)',
    },
  }),
  primary: css(base, {
    'backgroundColor': 'var(--sanity-color-selectable-primary-enabled-bg)',
    'borderBottom': '1px dashed var(--sanity-color-selectable-primary-enabled-fg)',
    'color': 'var(--sanity-color-selectable-primary-enabled-fg)',

    '&[data-link]': {
      borderBottom: '1px solid var(--sanity-color-selectable-primary-enabled-fg)',
    },
  }),
  caution: css(base, {
    'backgroundColor': 'var(--sanity-color-selectable-caution-enabled-bg)',
    'borderBottom': '1px dashed var(--sanity-color-selectable-caution-enabled-fg)',
    'color': 'var(--sanity-color-selectable-caution-enabled-fg)',

    '&[data-link]': {
      borderBottom: '1px solid var(--sanity-color-selectable-caution-enabled-fg)',
    },
  }),
  critical: css(base, {
    'backgroundColor': 'var(--sanity-color-selectable-critical-enabled-bg)',
    'borderBottom': '1px dashed var(--sanity-color-selectable-critical-enabled-fg)',
    'color': 'var(--sanity-color-selectable-critical-enabled-fg)',

    '&[data-link]': {
      borderBottom: '1px solid var(--sanity-color-selectable-critical-enabled-fg)',
    },
  }),
}
