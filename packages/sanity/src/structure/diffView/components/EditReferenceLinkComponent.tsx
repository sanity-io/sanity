import * as stylex from '@stylexjs/stylex'
import {useIntentLink} from 'sanity/router'

import {type ReferenceInputOptions} from '../../../core/form/studio/contexts/ReferenceInputOptions'

const styles = stylex.create({
  link: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: '0%',
    textDecoration: 'none',
    color: 'inherit',
  },
})

export const EditReferenceLinkComponent: ReferenceInputOptions['EditReferenceLinkComponent'] = ({
  children,
  documentId: _documentId,
  documentType,
}) => {
  const {href} = useIntentLink({
    intent: 'edit',
    params: {
      id: _documentId,
      type: documentType,
    },
  })

  return (
    <a {...stylex.props(styles.link)} href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  )
}
