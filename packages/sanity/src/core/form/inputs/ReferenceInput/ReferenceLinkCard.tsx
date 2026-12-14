import {type Path} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {type HTMLProps, type Ref, type RefAttributes} from 'react'

import {StudioCard, type StudioCardOwnProps} from '../../../astryx'
import {type TemplateOption} from '../../studio/contexts/ReferenceInputOptions'

const styles = stylex.create({
  // this is a hack to avoid layout jumps while previews are loading
  // there's probably better ways of solving this
  root: {
    minHeight: '33px',
    position: 'relative',
  },
})

interface ReferenceLinkCardProps extends Omit<StudioCardOwnProps, 'as'> {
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
  const {ref, as, documentId, documentType, parentRefPath, template, xstyle, ...cardProps} = props

  // If the child link is clicked without a document type, an error will be thrown.
  // This usually happens when the link is clicked before the document type has been resolved.
  // In this case, we don't want to pass the `as` prop to the card, as it will throw an error.
  const linkProps = documentId &&
    documentType && {
      // this determines the actual tag inserted into the DOM (either a HTML element or a component)
      as,
      documentId,
      documentType,
      parentRefPath,
      template,
    }

  return (
    <StudioCard
      {...cardProps}
      {...linkProps}
      data-ui="ReferenceLinkCard"
      ref={ref as unknown as Ref<HTMLDivElement>}
      xstyle={[styles.root, xstyle]}
    />
  )
}
