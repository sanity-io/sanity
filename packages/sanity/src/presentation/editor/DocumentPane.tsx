import {studioPath} from '@sanity/client/csm'
import {Card} from '@sanity/ui'
import * as stylex from '@stylexjs/stylex'
import {type ErrorInfo, Suspense, useCallback, useEffect, useMemo, useState} from 'react'
import {type Path} from 'sanity'
import {useTranslation} from 'sanity/i18n'
import {Code, VStack, Eyebrow} from 'ui5'

import {LoadingBlock} from '../../core/components/loadingBlock/LoadingBlock'
import {decodeJsonParams} from '../../router/utils/jsonParamsEncoding'
import {PaneLayout} from '../../structure/components/pane/PaneLayout'
import {DocumentPane as StructureDocumentPane} from '../../structure/panes/document/DocumentPane'
import {type DocumentPaneNode} from '../../structure/types'
import {ErrorBoundary} from '../../ui-components/errorBoundary/ErrorBoundary'
import {ErrorCard} from '../components/ErrorCard'
import {presentationLocaleNamespace} from '../i18n'
import {PresentationPaneRouterProvider} from '../paneRouter/PresentationPaneRouterProvider'
import {
  type PresentationNavigate,
  type PresentationSearchParams,
  type PresentationStateParams,
  type StructureDocumentPaneParams,
} from '../types'
import {usePresentationTool} from '../usePresentationTool'

const styles = stylex.create({
  wrappedCode: {
    whiteSpace: 'pre-wrap',
  },
})

export function DocumentPane(props: {
  documentId: string
  documentType: string
  onFocusPath: (state: Required<PresentationStateParams>) => void
  onEditReference: PresentationNavigate
  onStructureParams: (params: StructureDocumentPaneParams) => void
  structureParams: StructureDocumentPaneParams
  searchParams: PresentationSearchParams
}): React.JSX.Element {
  const {
    documentId,
    documentType,
    onFocusPath,
    onEditReference,
    onStructureParams,
    searchParams,
    structureParams,
  } = props
  const {template, templateParams} = structureParams

  const {t} = useTranslation(presentationLocaleNamespace)
  const {devMode} = usePresentationTool()

  const paneDocumentNode: DocumentPaneNode = useMemo(
    () => ({
      id: documentId,
      options: {
        id: documentId,
        type: documentType,
        template,
        templateParameters: decodeJsonParams(templateParams),
      },
      title: '',
      type: 'document',
    }),
    [documentId, documentType, template, templateParams],
  )

  const handleFocusPath = useCallback(
    (path: Path) => {
      return onFocusPath({
        id: documentId,
        type: documentType,
        path: studioPath.toString(path),
      })
    },
    [documentId, documentType, onFocusPath],
  )

  const [errorParams, setErrorParams] = useState<{
    info: ErrorInfo
    error: Error
  } | null>(null)

  const handleRetry = useCallback(() => setErrorParams(null), [])

  // Reset error state when parameters change
  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect -- pre-existing violation, to be fixed in a follow-up
    setErrorParams(null)
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- pre-existing violation, to be fixed in a follow-up
  }, [documentId, documentType, structureParams])

  if (errorParams) {
    return (
      <ErrorCard flex={1} message={t('document-pane.error.text')} onRetry={handleRetry}>
        {devMode && (
          // show runtime error message in dev mode
          <Card overflow="auto" padding={3} radius={2} tone="critical">
            <VStack gap={3}>
              <Eyebrow muted size={0} tone="critical" as="div" trim>
                {t('presentation-error.label')}
              </Eyebrow>
              <Code className={stylex.props(styles.wrappedCode).className} size={1} trim>
                {errorParams.error.message}
              </Code>
            </VStack>
          </Card>
        )}
      </ErrorCard>
    )
  }

  return (
    <ErrorBoundary onCatch={setErrorParams}>
      <PaneLayout style={{height: '100%'}}>
        <PresentationPaneRouterProvider
          searchParams={searchParams}
          onEditReference={onEditReference}
          onStructureParams={onStructureParams}
          structureParams={structureParams}
        >
          <Suspense fallback={<LoadingBlock showText />}>
            <StructureDocumentPane
              // oxlint-disable-next-line @sanity/i18n/no-attribute-string-literals
              paneKey="document"
              index={1}
              itemId="document"
              pane={paneDocumentNode}
              onFocusPath={handleFocusPath}
            />
          </Suspense>
        </PresentationPaneRouterProvider>
      </PaneLayout>
    </ErrorBoundary>
  )
}
