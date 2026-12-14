import {type Path} from '@sanity/types'
import {clsx} from 'clsx'
import {type ElementType, type Ref, type RefAttributes} from 'react'

import {
  SelectableCard,
  type SelectableCardProps,
} from '../../../../ui-components/selectableCard/SelectableCard'
import {type TemplateOption} from '../../studio/contexts/ReferenceInputOptions'
import {referenceLinkCard} from './ReferenceLinkCard.css'

interface ReferenceLinkCardProps extends Omit<SelectableCardProps, 'as' | 'ref'> {
  as: ElementType
  documentId: string
  documentType: string | undefined
  parentRefPath: Path
  template?: TemplateOption
}

export function ReferenceLinkCard(props: ReferenceLinkCardProps & RefAttributes<HTMLElement>) {
  const {ref, as, className, documentId, documentType, parentRefPath, template, ...cardProps} =
    props

  // If the child link is clicked without a document type, an error will be thrown.
  // This usually happens when the link is clicked before the document type has been resolved.
  // In this case, we don't render the link component, but a plain element.
  const linkProps = documentId &&
    documentType && {
      documentId,
      documentType,
      parentRefPath,
      template,
    }

  return (
    <SelectableCard
      {...cardProps}
      {...linkProps}
      as={linkProps ? as : 'div'}
      className={clsx(referenceLinkCard, className)}
      data-ui="ReferenceLinkCard"
      ref={ref as Ref<HTMLButtonElement>}
    />
  )
}
