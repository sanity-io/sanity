import {css} from '#styled-system/css'

export const chevronWrapper = css({
  marginInlineStart: 'auto',
})

export const crossDatasetReferencesDetails = css({
  'flex': 'none',

  '&[open] [data-chevron-wrapper]': {
    transform: 'rotate(180deg)',
  },
})

export const crossDatasetReferencesSummary = css({
  'listStyle': 'none',

  '&::-webkit-details-marker': {
    display: 'none',
  },
})

export const referencesTable = css({
  'inlineSize': '100%',
  'textAlign': 'start',
  'paddingBlock': 0,
  'paddingInline': 'var(--sui-space-2)',
  'borderCollapse': 'collapse',

  '& th': {
    padding: 'var(--sui-space-1)',
  },

  '& td': {
    paddingBlock: 0,
    paddingInline: 'var(--sui-space-1)',
  },

  '& tr > *:last-child': {
    textAlign: 'end',
  },
})

export const documentIdFlex = css({
  minBlockSize: '33px',
})
