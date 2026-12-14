import {semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import {DocumentIcon} from '@sanity/icons/Document'
import * as stylex from '@stylexjs/stylex'
import {IntentLink} from 'sanity/router'

import {Flex, Icon, Text, TextSkeleton} from '../../../../kit'
import {useSchema} from '../../../hooks/useSchema'
import {getDefaultVariant} from '../../../perspective/getDefaultVariant'
import {usePerspective} from '../../../perspective/usePerspective'
import {useDocumentPreviewValues} from '../../hooks/useDocumentPreviewValues'

const styles = stylex.create({
  link: {
    textDecorationLine: 'underline',
    textDecorationColor: semantic['--sanity-color-input-default-enabled-border'],
    textUnderlineOffset: 2,
    maxWidth: '20ch',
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
    <Flex alignItems="center" gap={2}>
      <Icon icon={DocumentIcon} size={1} trim />
      {isLoading ? (
        <TextSkeleton size={1} muted />
      ) : (
        <Text
          size={1}
          as={IntentLink}
          intent="edit"
          params={{id: documentId, type: documentType}}
          weight="medium"
          xstyle={styles.link}
          truncate={1}
          trim={true}
        >
          {value?.title || 'Untitled'}
        </Text>
      )}
    </Flex>
  )
}
