import {Card, Layer} from '@sanity/ui'
import {styled} from 'styled-components'

export const Root = styled(Layer)`
  position: sticky;
  bottom: 0;

  @media (max-width: 600px) {
    &[data-sanity-document-footer] {
      position: fixed;
      inset-inline: 0;
      bottom: 0;
    }
  }
`

export const RootCard = styled(Card)`
  padding-bottom: env(safe-area-inset-bottom);
`
