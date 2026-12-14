import {css} from '#styled-system/css'

export const badge = css({
  'background': 'var(--card-bg-color)',
  'boxSizing': 'border-box',
  'color': 'var(--card-fg-color)',
  'cursor': 'default',
  '&:not([hidden])': {
    display: 'inline-block',
    verticalAlign: 'top',
  },
})

/**
 * A badge's colors replace the Card's own `--card-bg-color` and `--card-fg-color`, so the text
 * inside follows them. The theme has no `neutral` badge: it is the default one.
 */
export const tone = {
  default: css({
    '--card-bg-color': 'var(--card-badge-default-bg-color)',
    '--card-fg-color': 'var(--card-badge-default-fg-color)',
  }),
  neutral: css({
    '--card-bg-color': 'var(--card-badge-neutral-bg-color, var(--card-badge-default-bg-color))',
    '--card-fg-color': 'var(--card-badge-neutral-fg-color, var(--card-badge-default-fg-color))',
  }),
  primary: css({
    '--card-bg-color': 'var(--card-badge-primary-bg-color)',
    '--card-fg-color': 'var(--card-badge-primary-fg-color)',
  }),
  suggest: css({
    '--card-bg-color': 'var(--card-badge-suggest-bg-color)',
    '--card-fg-color': 'var(--card-badge-suggest-fg-color)',
  }),
  positive: css({
    '--card-bg-color': 'var(--card-badge-positive-bg-color)',
    '--card-fg-color': 'var(--card-badge-positive-fg-color)',
  }),
  caution: css({
    '--card-bg-color': 'var(--card-badge-caution-bg-color)',
    '--card-fg-color': 'var(--card-badge-caution-fg-color)',
  }),
  critical: css({
    '--card-bg-color': 'var(--card-badge-critical-bg-color)',
    '--card-fg-color': 'var(--card-badge-critical-fg-color)',
  }),
}
