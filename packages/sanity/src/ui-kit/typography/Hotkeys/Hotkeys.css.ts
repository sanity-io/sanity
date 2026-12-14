import {css} from '#styled-system/css'

export const hotkeys = css({
  display: 'inline-flex',
  font: 'inherit',
  padding: '1px',
})

/** Half a step of the space scale between keys, unless `gap` says otherwise */
export const defaultGap = css({
  gap: 'calc({spacing.1} / 2)',
})
