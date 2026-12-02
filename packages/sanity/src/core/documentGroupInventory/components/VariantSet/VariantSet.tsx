import {Card} from '@sanity/ui'
import {getTheme_v2 as getThemeV2} from '@sanity/ui/theme'
import {styled} from 'styled-components'

export const VariantSet = styled(Card)(({theme}) => {
  const {color} = getThemeV2(theme)

  return `
  display: grid !important;
  grid-template-columns: min-content max-content minmax(0, 1fr);
  column-gap: var(--space-3);

  * + & {
    border-block-start: 1px solid ${color.border};
  }
`
})
