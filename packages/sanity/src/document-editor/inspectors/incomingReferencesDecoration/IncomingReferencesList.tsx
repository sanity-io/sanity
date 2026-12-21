import {Card} from '@sanity/ui'
import {useTranslation} from 'sanity/i18n'
import {Text, Flex, VStack} from 'ui5'

import {documentEditorLocaleNamespace} from '../../../core/i18n/localeNamespaces'
import {useDocumentEditor} from '../../hooks/useDocumentEditor'
import {CrossDatasetIncomingReferenceType} from './CrossDatasetIncomingReference/CrossDatasetIncomingReferenceType'
import {IncomingReferencesType} from './IncomingReferencesType'
import {type IncomingReferencesOptions, isCrossDatasetIncomingReference} from './types'

export function IncomingReferencesList({
  types,
  onLinkDocument,
  actions,
  filter,
  filterParams,
  name,
  creationAllowed,
}: IncomingReferencesOptions) {
  const {documentId, documentType} = useDocumentEditor()
  const {t} = useTranslation(documentEditorLocaleNamespace)

  if (!types || types?.length === 0) {
    return (
      <Card border radius={2} padding={3} tone="critical">
        <Flex alignItems="center" justifyContent="center">
          <Text size={1} muted as="div" trim={true} tone="critical">
            {t('incoming-references-input.types-not-defined')}
          </Text>
        </Flex>
      </Card>
    )
  }

  return (
    <VStack gap={3}>
      {types.map((type) => {
        if (isCrossDatasetIncomingReference(type)) {
          return (
            <CrossDatasetIncomingReferenceType
              key={`${type.type}-${type.dataset || ''}`}
              type={type}
              referenced={{id: documentId, type: documentType}}
              shouldRenderTitle={types.length > 1}
            />
          )
        }
        return (
          <IncomingReferencesType
            key={type.type}
            type={type}
            referenced={{id: documentId, type: documentType}}
            onLinkDocument={onLinkDocument}
            actions={actions}
            shouldRenderTitle={types.length > 1}
            fieldName={name}
            creationAllowed={creationAllowed}
            filter={filter}
            filterParams={filterParams}
          />
        )
      })}
    </VStack>
  )
}
