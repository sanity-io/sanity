import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import * as stylex from '@stylexjs/stylex'
import {useTranslation} from 'sanity/i18n'

import {StudioCard} from '../../../core/astryx'
import {structureLocaleNamespace} from '../../i18n'
import {useDocumentPane} from '../../panes/document/useDocumentPane'
import {CrossDatasetIncomingReferenceType} from './CrossDatasetIncomingReference/CrossDatasetIncomingReferenceType'
import {IncomingReferencesType} from './IncomingReferencesType'
import {type IncomingReferencesOptions, isCrossDatasetIncomingReference} from './types'

const styles = stylex.create({
  muted: {
    color: 'var(--card-muted-fg-color)',
  },
})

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
      <StudioCard border padding={3} radius={2} tone="critical">
        <HStack align="center" justify="center">
          <Text as="div" color="inherit" hasCapsize type="supporting" xstyle={styles.muted}>
            {t('incoming-references-input.types-not-defined')}
          </Text>
        </HStack>
      </StudioCard>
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
