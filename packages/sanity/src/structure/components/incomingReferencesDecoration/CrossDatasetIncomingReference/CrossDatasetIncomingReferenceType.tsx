import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {type SchemaType} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {Suspense, use, useCallback, useMemo} from 'react'
import {type ObservablePromise, useObservablePromise} from 'react-rx'
import {useClient} from 'sanity'
import {useTranslation} from 'sanity/i18n'

import {StudioCard} from '../../../../core/astryx'
import {CommandList} from '../../../../core/components/commandList/CommandList'
import {type CommandListRenderItemCallback} from '../../../../core/components/commandList/types'
import {LoadingBlock} from '../../../../core/components/loadingBlock/LoadingBlock'
import {useSchema} from '../../../../core/hooks/useSchema'
import {useDocumentPreviewStore} from '../../../../core/store/datastores'
import {DEFAULT_STUDIO_CLIENT_OPTIONS} from '../../../../core/studioClient'
import {structureLocaleNamespace} from '../../../i18n'
import {INCOMING_REFERENCES_ITEM_HEIGHT, IncomingReferencesListContainer} from '../shared'
import {type CrossDatasetIncomingReference} from '../types'
import {CrossDatasetIncomingReferenceDocumentPreview} from './CrossDatasetIncomingReferenceDocumentPreview'
import {
  type CrossDatasetIncomingReferenceDocument,
  getCrossDatasetIncomingReferences,
} from './getCrossDatasetIncomingReferences'

const styles = stylex.create({
  root: {
    marginBottom: primitives['--sanity-space-2'],
  },
  title: {
    paddingBlock: primitives['--sanity-space-2'],
    paddingInline: 0,
  },
  empty: {
    padding: primitives['--sanity-space-2'],
  },
})

export function CrossDatasetIncomingReferenceType({
  type,
  referenced,
  shouldRenderTitle,
}: {
  shouldRenderTitle: boolean
  referenced: {id: string; type: string}
  type: CrossDatasetIncomingReference
}) {
  const client = useClient(DEFAULT_STUDIO_CLIENT_OPTIONS)
  const documentPreviewStore = useDocumentPreviewStore()

  const references$ = useMemo(
    () =>
      getCrossDatasetIncomingReferences({
        documentId: referenced.id,
        client,
        type: type,
        documentPreviewStore,
      }),
    [client, type, referenced.id, documentPreviewStore],
  )

  const referencesPromise = useObservablePromise(references$)

  const schema = useSchema()
  const {t} = useTranslation(structureLocaleNamespace)
  const schemaType = schema.get(type.type)

  if (!schemaType) return null
  return (
    <Suspense
      fallback={
        <LoadingBlock showText title={t('incoming-references-input.types-loading-cross-dataset')} />
      }
    >
      <CrossDatasetIncomingReferenceTypeList
        referencesPromise={referencesPromise}
        schemaType={schemaType}
        shouldRenderTitle={shouldRenderTitle}
        type={type}
      />
    </Suspense>
  )
}

function CrossDatasetIncomingReferenceTypeList({
  type,
  shouldRenderTitle,
  referencesPromise,
  schemaType,
}: {
  shouldRenderTitle: boolean
  type: CrossDatasetIncomingReference
  referencesPromise: ObservablePromise<CrossDatasetIncomingReferenceDocument[]>
  schemaType: SchemaType
}) {
  const documents = use(referencesPromise)

  const {t} = useTranslation(structureLocaleNamespace)

  const renderItem = useCallback<
    CommandListRenderItemCallback<CrossDatasetIncomingReferenceDocument>
  >(
    (document) => <CrossDatasetIncomingReferenceDocumentPreview document={document} type={type} />,
    [type],
  )

  return (
    <VStack gap={2} xstyle={styles.root}>
      {shouldRenderTitle && (
        <div {...stylex.props(styles.title)}>
          <Text as="div" hasCapsize type="label">
            {type.title || schemaType?.title}
          </Text>
        </div>
      )}
      <StudioCard border padding={1} radius={2} tone="default">
        {documents && documents.length > 0 ? (
          <IncomingReferencesListContainer itemCount={documents.length}>
            <CommandList
              activeItemDataAttr="data-hovered"
              ariaLabel={t('incoming-references-input.list-label', {
                type: type.title || schemaType?.title,
              })}
              canReceiveFocus
              fixedHeight
              getItemKey={(index) => documents[index].id}
              itemHeight={INCOMING_REFERENCES_ITEM_HEIGHT}
              items={documents}
              onlyShowSelectionWhenActive
              overscan={5}
              renderItem={renderItem}
              wrapAround={false}
            />
          </IncomingReferencesListContainer>
        ) : (
          <HStack align="center" justify="center" xstyle={styles.empty}>
            <Text as="div" color="secondary" hasCapsize type="supporting">
              {t('incoming-references-input.no-items')}
            </Text>
          </HStack>
        )}
      </StudioCard>
    </VStack>
  )
}
