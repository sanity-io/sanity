import {css} from '#styled-system/css'

export const chevronWrapper = css({
  'marginLeft': 'auto',

  'details[open] &': {
    transform: 'rotate(180deg)',
  },
})

export const crossDatasetReferencesDetails = css({
  flex: 'none',
})

export const crossDatasetReferencesSummary = css({
  'listStyle': 'none',

  '&::-webkit-details-marker': {
    display: 'none',
  },
})

export const table = css({
  'width': '100%',
  'textAlign': 'left',
  'padding': '0 {spacing.2}',
  'borderCollapse': 'collapse',

  '& th': {
    padding: '{spacing.1}',
  },

  '& td': {
    padding: '0 {spacing.1}',
  },

  '& tr > *:last-child': {
    textAlign: 'right',
  },
})

// Doubled class: `Flex` sets its own `min-height: 0`
export const documentIdFlex = css({
  '&&': {minHeight: '33px'},
})
