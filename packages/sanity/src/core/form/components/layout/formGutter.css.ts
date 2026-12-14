import {css} from '#styled-system/css'

/**
 * Declares the custom properties that control the form gutter. Compose it into a rule that
 * reads `data-gutter` on the same element.
 */
export const formGutterVars = css.raw({
  '--formGutterSize': '0px',
  '--formGutterGap': '0px',
  '&[data-gutter="true"]': {
    '--formGutterSize': 'var(--sui-space-4)',
    '--formGutterGap': 'var(--sui-space-3)',
  },
})

export const formContainer = css(formGutterVars, {
  boxSizing: 'border-box',
  marginInline: 'auto',
  paddingInline: 'var(--sui-space-4)',
  paddingBlockStart: 'var(--sui-space-5)',
  paddingBlockEnd: 'var(--sui-space-9)',
  maxWidth:
    'calc(var(--sui-container-1) + (var(--formGutterSize) * 2) + (var(--formGutterGap) * 2))',
})

export const formRow = css(formGutterVars, {
  'display': 'grid',
  'gridTemplateAreas': "'gutterStart body gutterEnd'",
  'gridTemplateColumns': 'var(--formGutterSize) 1fr var(--formGutterSize)',
  'gap': 'var(--formGutterGap)',
  // Collapse the end gutter and gap for nested rows.
  '[data-ui="FormRow"] &': {
    gridTemplateColumns: 'var(--formGutterSize) 1fr 0',
    marginInlineEnd: 'calc(var(--formGutterGap) * -1)',
  },
})

export const formCell = {
  gutterStart: css({gridArea: 'gutterStart', minWidth: 0}),
  body: css({gridArea: 'body', minWidth: 0}),
  gutterEnd: css({gridArea: 'gutterEnd', minWidth: 0}),
}
