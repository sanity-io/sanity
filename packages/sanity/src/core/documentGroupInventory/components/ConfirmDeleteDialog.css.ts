import {css} from '#styled-system/css'

export const chevronWrapper = css({
  'marginInlineStart': 'auto',
  'details[open] &': {transform: 'rotate(180deg)'},
})

export const crossDatasetReferencesDetails = css({flex: 'none'})

export const crossDatasetReferencesSummary = css({
  'listStyle': 'none',
  '&::-webkit-details-marker': {display: 'none'},
})

export const table = css({
  'inlineSize': '100%',
  'textAlign': 'start',
  'paddingBlock': 0,
  'paddingInline': '{spacing.2}',
  'borderCollapse': 'collapse',
  '& th': {padding: '{spacing.1}'},
  '& td': {paddingBlock: 0, paddingInline: '{spacing.1}'},
  '& tr > *:last-child': {textAlign: 'end'},
})

export const documentIdFlex = css({minBlockSize: '33px'})
