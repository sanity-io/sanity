import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {DocumentIcon} from '@sanity/icons/Document'
import * as stylex from '@stylexjs/stylex'
import {IntentLink} from 'sanity/router'

import {TextWithTone} from '../../../components/textWithTone/TextWithTone'
import {useSchema} from '../../../hooks/useSchema'
import {getDefaultVariant} from '../../../perspective/getDefaultVariant'
import {usePerspective} from '../../../perspective/usePerspective'
import {useDocumentPreviewValues} from '../../hooks/useDocumentPreviewValues'
import {TasksTextSkeleton} from '../TasksTextSkeleton'

const styles = stylex.create({
  link: {
    color: 'inherit',
    display: 'block',
    maxWidth: '20ch',
    textDecorationColor: semantic['--sanity-color-input-default-enabled-border'],
    textDecorationLine: 'underline',
    textUnderlineOffset: '2px',
  },
})

export function DocumentPreview({
  documentId,
  documentType,
}: {
  documentId: string
  documentType: string
}) {
  const schema = useSchema()
  const documentSchema = schema.get(documentType)
  const {perspectiveStack, selectedVariantNames} = usePerspective()
  const selectedVariantName = getDefaultVariant(selectedVariantNames)
  const {isLoading, value} = useDocumentPreviewValues({
    documentId,
    documentType,
    perspectiveStack,
    variant: selectedVariantName,
  })

  if (!documentSchema) {
    return null
  }

  return (
    <HStack align="center" gap={2}>
      <Icon icon={DocumentIcon} size="sm" />
      {isLoading ? (
        <TasksTextSkeleton />
      ) : (
        <IntentLink
          {...stylex.props(styles.link)}
          intent="edit"
          params={{id: documentId, type: documentType}}
        >
          <TextWithTone tone="neutral" size={1} weight="medium" truncate>
            {value?.title || 'Untitled'}
          </TextWithTone>
        </IntentLink>
      )}
    </HStack>
  )
}
