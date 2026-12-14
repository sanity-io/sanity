import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {VStack} from '@astryxdesign/core/VStack'
import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import * as stylex from '@stylexjs/stylex'
import {useMemo} from 'react'
import {Translate, useTranslation} from 'sanity/i18n'
import {StateLink} from 'sanity/router'

import {StudioCard} from '../../core/astryx'
import {PreviewCard} from '../../core/components/previewCard/PreviewCard'
import {TextWithTone} from '../../core/components/textWithTone/TextWithTone'
import {useSchema} from '../../core/hooks/useSchema'
import {SanityDefaultPreview} from '../../core/preview/components/SanityDefaultPreview'
import {getPreviewValueWithFallback} from '../../core/preview/utils/getPreviewValueWithFallback'
import {getPublishedId} from '../../core/util/draftUtils'
import {presentationLocaleNamespace} from '../i18n'
import {
  type MainDocumentState,
  type PresentationNavigate,
  type PresentationSearchParams,
  type PresentationStateParams,
  type StructureDocumentPaneParams,
} from '../types'
import {DocumentBreadcrumb} from './DocumentBreadcrumb'
import {DocumentListPane} from './DocumentListPane'
import {DocumentPanel} from './DocumentPanel'
import usePreviewState from './usePreviewState'

const styles = stylex.create({
  column: {
    flexBasis: '0%',
    flexGrow: 1,
    height: '100%',
  },
  grow: {
    flexBasis: '0%',
    flexGrow: 1,
  },
  growShrinkable: {
    flexBasis: '0%',
    flexGrow: 1,
    minHeight: 0,
  },
  fixed: {
    flexBasis: 'auto',
    flexGrow: 0,
    flexShrink: 0,
  },
})

export function ContentEditor(props: {
  documentId?: string
  documentType?: string
  mainDocumentState?: MainDocumentState
  onEditReference: PresentationNavigate
  onFocusPath: (state: Required<PresentationStateParams>) => void
  onStructureParams: (params: StructureDocumentPaneParams) => void
  refs: {_id: string; _type: string}[]
  visualOrderPublishedIds: string[]
  structureParams: StructureDocumentPaneParams
  searchParams: PresentationSearchParams
}): React.JSX.Element {
  const {
    documentId,
    documentType,
    mainDocumentState,
    onEditReference,
    onFocusPath,
    onStructureParams,
    refs,
    visualOrderPublishedIds,
    searchParams,
    structureParams,
  } = props

  const {t} = useTranslation(presentationLocaleNamespace)
  const schema = useSchema()

  const mainDocumentLinkState = useMemo(
    () => ({
      id: mainDocumentState?.document?._id,
      type: mainDocumentState?.document?._type,
      _searchParams: Object.entries(searchParams),
    }),
    [mainDocumentState, searchParams],
  )

  const schemaType = useMemo(
    () => schema.get(mainDocumentState?.document?._type || 'shoe')!,
    [mainDocumentState, schema],
  )

  const previewState = usePreviewState(mainDocumentState?.document?._id || '', schemaType)

  const preview = useMemo(() => {
    if (!mainDocumentState?.document) return null

    return (
      <SanityDefaultPreview
        {...getPreviewValueWithFallback({
          snapshot: previewState.snapshot,
          fallback: mainDocumentState.document,
        })}
        schemaType={schemaType}
        status={
          <StudioCard padding={1} radius={2} shadow={1}>
            <TextWithTone tone="neutral" muted size={0} weight="medium">
              {t('main-document.label')}
            </TextWithTone>
          </StudioCard>
        }
      />
    )
  }, [mainDocumentState, schemaType, t, previewState])

  const mainDocumentLink = (
    <PreviewCard
      focusRing
      as={StateLink}
      state={mainDocumentLinkState}
      data-as="a"
      data-testid="presentation-main-document-link"
      radius={2}
      tone="inherit"
    >
      {preview}
    </PreviewCard>
  )

  if (documentId && documentType) {
    const mainDocument = mainDocumentState?.document
    const isOtherThanMainDocument =
      mainDocument && getPublishedId(documentId) !== getPublishedId(mainDocument._id)

    return (
      <VStack xstyle={styles.column}>
        <StudioCard padding={3} borderBottom>
          <DocumentBreadcrumb
            documentId={documentId}
            documentType={documentType}
            mainDocument={
              mainDocument && isOtherThanMainDocument
                ? {id: mainDocument._id, type: mainDocument._type, linkState: mainDocumentLinkState}
                : undefined
            }
          />
        </StudioCard>
        <VStack xstyle={styles.growShrinkable}>
          <DocumentPanel
            documentId={documentId}
            documentType={documentType}
            onEditReference={onEditReference}
            onFocusPath={onFocusPath}
            onStructureParams={onStructureParams}
            searchParams={searchParams}
            structureParams={structureParams}
          />
        </VStack>
      </VStack>
    )
  }

  return (
    <VStack xstyle={styles.column}>
      {mainDocumentState && (
        <StudioCard padding={3} tone={mainDocumentState.document ? 'inherit' : 'caution'}>
          {mainDocumentState.document ? (
            mainDocumentLink
          ) : (
            <StudioCard padding={2} radius={2} tone="inherit">
              <HStack gap={3}>
                <div {...stylex.props(styles.fixed)}>
                  <Icon icon={WarningOutlineIcon} size="sm" color="warning" />
                </div>
                <div {...stylex.props(styles.grow)}>
                  <TextWithTone tone="caution" size={1}>
                    <Translate
                      t={t}
                      i18nKey="main-document.missing.text"
                      components={{Code: 'code'}}
                      values={{path: mainDocumentState.path}}
                    />
                  </TextWithTone>
                </div>
              </HStack>
            </StudioCard>
          )}
        </StudioCard>
      )}

      <DocumentListPane
        mainDocumentState={mainDocumentState}
        onEditReference={onEditReference}
        onStructureParams={onStructureParams}
        searchParams={searchParams}
        refs={refs}
        visualOrderPublishedIds={visualOrderPublishedIds}
      />
    </VStack>
  )
}
