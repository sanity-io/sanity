import {css} from '#styled-system/css'

/**
 * A segment of a string diff. `data-tone` paints it like a pressed bleed button of that tone, and
 * a deleted one shows its text through `data-text`, struck through and faded.
 */
export const segmentStyle = css({
  '&[data-tone]': {
    textDecoration: 'none',
  },
  '&[data-tone="default"]': {
    backgroundColor: 'var(--sanity-color-selectable-default-pressed-bg)',
    color: 'var(--sanity-color-selectable-default-pressed-fg)',
  },
  '&[data-tone="primary"]': {
    backgroundColor: 'var(--sanity-color-selectable-primary-pressed-bg)',
    color: 'var(--sanity-color-selectable-primary-pressed-fg)',
  },
  '&[data-tone="positive"]': {
    backgroundColor: 'var(--sanity-color-selectable-positive-pressed-bg)',
    color: 'var(--sanity-color-selectable-positive-pressed-fg)',
  },
  '&[data-tone="caution"]': {
    backgroundColor: 'var(--sanity-color-selectable-caution-pressed-bg)',
    color: 'var(--sanity-color-selectable-caution-pressed-fg)',
  },
  '&[data-tone="critical"]': {
    backgroundColor: 'var(--sanity-color-selectable-critical-pressed-bg)',
    color: 'var(--sanity-color-selectable-critical-pressed-fg)',
  },
  '&[data-tone="suggest"]': {
    backgroundColor: 'var(--sanity-color-selectable-suggest-pressed-bg)',
    color: 'var(--sanity-color-selectable-suggest-pressed-fg)',
  },
  'del&': {
    'opacity': 0.5,
    'textDecoration': 'line-through',

    '&::before': {
      textDecoration: 'line-through',
      content: 'attr(data-text)',
    },
  },
  'ins&': {
    textDecoration: 'none',
  },
})
