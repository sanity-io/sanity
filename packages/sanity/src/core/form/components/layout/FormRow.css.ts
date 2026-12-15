import {css} from '#styled-system/css'

import {formGutterCustomProperties} from './formGutter.css'

export const formRow = css(formGutterCustomProperties, {
  'display': 'grid',
  'gridTemplateAreas': '"gutterStart body gutterEnd"',
  'gridTemplateColumns': 'var(--formGutterSize) 1fr var(--formGutterSize)',
  'gap': 'var(--formGutterGap)',

  // Collapse the end gutter and gap for nested rows.
  '[data-ui="FormRow"] &': {
    gridTemplateColumns: 'var(--formGutterSize) 1fr 0',
    marginInlineEnd: 'calc(var(--formGutterGap) * -1)',
  },
})

export const formCell = css({
  minWidth: 0,
})

export const formCellArea = {
  gutterStart: css({gridArea: 'gutterStart'}),
  body: css({gridArea: 'body'}),
  gutterEnd: css({gridArea: 'gutterEnd'}),
} as const
