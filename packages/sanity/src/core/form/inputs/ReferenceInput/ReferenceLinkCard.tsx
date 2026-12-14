import {type Path} from '@sanity/types'
import {clsx} from 'clsx'
import {type HTMLProps, type Ref, type RefAttributes} from 'react'

import {Card, type CardProps} from '../../../../ui-kit'
import {type TemplateOption} from '../../studio/contexts/ReferenceInputOptions'
import {referenceLinkCard} from './ReferenceLinkCard.css'

interface ReferenceLinkCardProps extends CardProps {
  as: any
  documentId: string
  documentType: string | undefined
  parentRefPath: Path
  template?: TemplateOption
}

export function ReferenceLinkCard(
  props: ReferenceLinkCardProps &
    Omit<HTMLProps<HTMLElement>, 'as' | 'ref'> &
    RefAttributes<HTMLElement>,
) {
  const {ref, as, className, documentId, documentType, parentRefPath, template, ...cardProps} =
    props

  // If the child link is clicked without a document type, an error will be thrown.
  // This usually happens when the link is clicked before the document type has been resolved.
  // In this case, we don't want to pass the `as` prop to the Card component, as it will throw an error.
  const linkProps = documentId &&
    documentType && {
      // this will make the kit Card style it as a link
      'data-as': 'a',
      // this determines the actual tag inserted into the DOM (either a HTML element or a component)
      as,
      'documentId': documentId,
      'documentType': documentType,
      'parentRefPath': parentRefPath,
      'template': template,
    }

  return (
    <Card
      {...cardProps}
      {...linkProps}
      className={clsx(referenceLinkCard, className)}
      data-ui="ReferenceLinkCard"
      ref={ref as unknown as Ref<HTMLDivElement>}
    />
  )
}
