import {css} from '#styled-system/css'

export const chevronWrapper = css({
  marginLeft: 'auto',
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
  'width': '100%',
  'textAlign': 'left',
  'padding': '0 var(--sui-space-2)',
  'borderCollapse': 'collapse',

  '& th': {
    padding: 'var(--sui-space-1)',
  },

  '& td': {
    padding: '0 var(--sui-space-1)',
  },

  '& tr > *:last-child': {
    textAlign: 'right',
  },
})

export const documentIdFlex = css({
  minHeight: '33px',
})
