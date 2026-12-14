import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {type SanityDocument} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {Suspense, use, useCallback, useMemo} from 'react'
import {type ObservablePromise, useObservablePromise} from 'react-rx'
import {map} from 'rxjs'
import {useClient} from 'sanity'
import {useTranslation} from 'sanity/i18n'

import {StudioCard} from '../../../../../core/astryx'
import {CommandList} from '../../../../../core/components/commandList/CommandList'
import {type CommandListRenderItemCallback} from '../../../../../core/components/commandList/types'
import {LoadingBlock} from '../../../../../core/components/loadingBlock/LoadingBlock'
import {useSchema} from '../../../../../core/hooks/useSchema'
import {useDocumentPreviewStore} from '../../../../../core/store/datastores'
import {useWorkspace} from '../../../../../core/studio/workspace'
import {DEFAULT_STUDIO_CLIENT_OPTIONS} from '../../../../../core/studioClient'
import {CrossDatasetIncomingReferenceDocumentPreview} from '../../../../components/incomingReferencesDecoration/CrossDatasetIncomingReference/CrossDatasetIncomingReferenceDocumentPreview'
import {
  type CrossDatasetIncomingReferenceDocument,
  getCrossDatasetIncomingReferences,
} from '../../../../components/incomingReferencesDecoration/CrossDatasetIncomingReference/getCrossDatasetIncomingReferences'
import {getIncomingReferences} from '../../../../components/incomingReferencesDecoration/getIncomingReferences'
import {
  INCOMING_REFERENCES_ITEM_HEIGHT,
  IncomingReferencesListContainer,
} from '../../../../components/incomingReferencesDecoration/shared'
import {structureLocaleNamespace} from '../../../../i18n'
import {textStyles} from '../../textStyles'
import {useDocumentPaneInfo} from '../../useDocumentPaneInfo'
import {IncomingReferenceDocument} from './IncomingReferenceDocument'

const layoutStyles = stylex.create({
  layout1: {
    marginBlockEnd: primitives['--sanity-space-2'],
  },
})

interface TypeSectionProps<T> {
  type: string
  documents: T[]
  renderItem: CommandListRenderItemCallback<T>
  getItemKey: (index: number) => string
  emptyMessage: string
}

function TypeSection<T>({
  type,
  documents,
  renderItem,
  getItemKey,
  emptyMessage,
}: TypeSectionProps<T>) {
  const schema = useSchema()
  const {t} = useTranslation(structureLocaleNamespace)
  const schemaType = schema.get(type)
  const title = schemaType?.title || type

  return (
    <VStack key={type} padding={2} gap={1} xstyle={layoutStyles.layout1}>
      <HStack align="center" justify="between" paddingBlockEnd={2} gap={2}>
        <VStack padding={2}>
          <Text type="supporting" color="inherit" weight="medium" as="div" hasCapsize>
            {title}
          </Text>
        </VStack>
      </HStack>
      {documents.length > 0 ? (
        <StudioCard radius={2} padding={1} border tone="default">
          <IncomingReferencesListContainer $itemCount={documents.length}>
            <CommandList
              activeItemDataAttr="data-hovered"
              ariaLabel={t('incoming-references-input.list-label', {type: title})}
              canReceiveFocus
              fixedHeight
              getItemKey={getItemKey}
              itemHeight={INCOMING_REFERENCES_ITEM_HEIGHT}
              items={documents}
              onlyShowSelectionWhenActive
              overscan={5}
              renderItem={renderItem}
              wrapAround={false}
            />
          </IncomingReferencesListContainer>
        </StudioCard>
      ) : (
        <VStack padding={0}>
          <StudioCard border radius={3} padding={1} tone="default">
            <VStack paddingBlock={3} paddingInline={2}>
              <Text type="supporting" color="inherit" as="div" hasCapsize xstyle={textStyles.muted}>
                {emptyMessage}
              </Text>
            </VStack>
          </StudioCard>
        </VStack>
      )}
    </VStack>
  )
}

function groupByType<Doc>(documents: Doc[], getType: (doc: Doc) => string) {
  // Group with a Map rather than a plain object: type names are user-defined,
  // so keys like "__proto__" must not collide with object prototype members.
  const documentsByType = new Map<string, Doc[]>()
  for (const doc of documents) {
    const type = getType(doc)
    const group = documentsByType.get(type)
    if (group) group.push(doc)
    else documentsByType.set(type, [doc])
  }
  return Array.from(documentsByType, ([type, docs]) => ({type, documents: docs}))
}

export function IncomingReferencesList() {
  const {documentId} = useDocumentPaneInfo()
  const {t} = useTranslation(structureLocaleNamespace)
  const {getClient} = useWorkspace()
  const documentPreviewStore = useDocumentPreviewStore()
  const client = useClient(DEFAULT_STUDIO_CLIENT_OPTIONS)

  const references$ = useMemo(
    () =>
      getIncomingReferences({
        documentId,
        documentPreviewStore,
        getClient,
      }).pipe(map((documents) => groupByType(documents, (doc) => doc._type))),
    [documentId, documentPreviewStore, getClient],
  )
  const referencesPromise = useObservablePromise(references$)

  const crossDatasetIncomingRefs$ = useMemo(
    () =>
      getCrossDatasetIncomingReferences({documentId, client, documentPreviewStore}).pipe(
        map((documents) => groupByType(documents, (doc) => doc.type)),
      ),
    [client, documentId, documentPreviewStore],
  )
  const crossDatasetRefsPromise = useObservablePromise(crossDatasetIncomingRefs$)

  return (
    <Suspense
      fallback={<LoadingBlock showText title={t('incoming-references-input.types-loading')} />}
    >
      <LoadedIncomingReferencesList
        crossDatasetRefsPromise={crossDatasetRefsPromise}
        documentId={documentId}
        referencesPromise={referencesPromise}
      />
    </Suspense>
  )
}

function LoadedIncomingReferencesList({
  documentId,
  referencesPromise,
  crossDatasetRefsPromise,
}: {
  documentId: string
  referencesPromise: ObservablePromise<Array<{type: string; documents: SanityDocument[]}>>
  crossDatasetRefsPromise: ObservablePromise<
    Array<{type: string; documents: CrossDatasetIncomingReferenceDocument[]}>
  >
}) {
  // Both requests run in parallel — they start when the parent creates the
  // promises, and this component waits for the slower of the two.
  const references = use(referencesPromise)
  const crossDatasetRefs = use(crossDatasetRefsPromise)

  const {t} = useTranslation(structureLocaleNamespace)

  const renderSameDatasetItem = useCallback<CommandListRenderItemCallback<SanityDocument>>(
    (document) => <IncomingReferenceDocument document={document} referenceToId={documentId} />,
    [documentId],
  )

  const renderCrossDatasetItem = useCallback<
    CommandListRenderItemCallback<CrossDatasetIncomingReferenceDocument>
  >((document) => <CrossDatasetIncomingReferenceDocumentPreview document={document} />, [])

  const emptyMessage = t('incoming-references-pane.no-references-found')

  const showEmptyState = references.length === 0 && crossDatasetRefs.length === 0

  return (
    <>
      {showEmptyState && (
        <StudioCard border radius={3} padding={1} tone="default">
          <VStack paddingBlock={3} paddingInline={2}>
            <Text type="supporting" color="inherit" as="div" hasCapsize xstyle={textStyles.muted}>
              {t('incoming-references-pane.no-references')}
            </Text>
          </VStack>
        </StudioCard>
      )}
      {references.map(({type, documents}) => (
        <TypeSection
          key={type}
          type={type}
          documents={documents}
          renderItem={renderSameDatasetItem}
          getItemKey={(index) => documents[index]._id}
          emptyMessage={emptyMessage}
        />
      ))}
      {crossDatasetRefs.map(({type, documents}) => (
        <TypeSection
          key={type}
          type={type}
          documents={documents}
          renderItem={renderCrossDatasetItem}
          getItemKey={(index) => documents[index].id}
          emptyMessage={emptyMessage}
        />
      ))}
    </>
  )
}
