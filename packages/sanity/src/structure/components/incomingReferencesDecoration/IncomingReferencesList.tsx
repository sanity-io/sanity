import {useTranslation} from 'sanity/i18n'
import {Box, Flex, Text, VStack} from '@sanity/ui'

import {toneClassName} from '../../../ui-components/tones/tones'
import {structureLocaleNamespace} from '../../i18n'
import {useDocumentPane} from '../../panes/document/useDocumentPane'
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
  const {documentId, documentType} = useDocumentPane()
  const {t} = useTranslation(structureLocaleNamespace)

  if (!types || types?.length === 0) {
    return (
      <Box border className={toneClassName('critical')} padding={3} radius={2}>
        <Flex alignItems="center" justifyContent="center">
          <Text size={1} muted as="div" trim={true} tone="critical">
            {t('incoming-references-input.types-not-defined')}
          </Text>
        </Flex>
      </Box>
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
