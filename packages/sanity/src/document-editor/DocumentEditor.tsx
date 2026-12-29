import {type Path} from '@sanity/types'
import {memo, Suspense, useMemo} from 'react'
import {usePerspective} from 'sanity'

import {LoadingBlock} from '../core/components/loadingBlock/LoadingBlock'
import {
  getCreatableVariantTarget,
  useTargetDocumentState,
} from '../core/hooks/useTargetDocumentState'
import {getDefaultVariant} from '../core/perspective/getDefaultVariant'
import {useTemplatePermissions} from '../core/store/grants/templatePermissions'
import {useWorkspace} from '../core/studio/workspace'
import {getPublishedId} from '../core/util/draftUtils'
import {DEFAULT_DOCUMENT_EDITOR_HOST} from './defaultHost/defaultDocumentEditorHost'
import {DocumentEditorRoot} from './DocumentEditorRoot'
import {useResetHistoryParams} from './hooks/useResetHistoryParams'
import {type DocumentEditorFeatures, type DocumentEditorHost} from './host'
import {useDocumentEditorLayoutComponent} from './layout/useDocumentEditorLayoutComponent'
import {type DocumentEditorPane} from './provider/types'
import {
  StandalonePaneRouterProvider,
  type StandalonePaneParamsOptions,
} from './standalone/StandalonePaneRouterProvider'

/**
 * The features a tool may change on the host it renders the editor with. The others are about
 * panes, which a standalone editor does not have.
 *
 * @internal
 */
export type DocumentEditorFeatureOverrides = Partial<
  Pick<DocumentEditorFeatures, 'perspectivePicker' | 'resizablePanes' | 'reviewChanges'>
>

/** @internal */
export interface DocumentEditorProps extends StandalonePaneParamsOptions {
  documentId: string
  documentType: string
  /** Overrides features of the host, to hide the perspective picker, for one. */
  features?: DocumentEditorFeatureOverrides
  /** The pane shell and features. Defaults to a neutral shell, see `DEFAULT_DOCUMENT_EDITOR_HOST`. */
  host?: DocumentEditorHost
  /** Called when the editor closes its pane, which it does after the document is deleted. */
  onClose?: () => void
  onFocusPath?: (path: Path) => void
  /** The initial value template a new document is created from. */
  templateName?: string
  templateParameters?: Record<string, unknown>
}

const LOADING = <LoadingBlock fill />

/**
 * The document editor on its own, for tools other than Structure: the header, the form, the
 * document actions in the footer and the inspectors, in the layout that the
 * `document.components.layout` middleware composes, so the comments and the diff view work too.
 *
 * The pane's params (the open inspector, the revisions the history compares, the focused field) are
 * kept in memory, or controlled with `params` and `onParamsChange`. Links to other documents use
 * the `edit` intent.
 *
 * @internal
 */
export const DocumentEditor = memo(function DocumentEditor(props: DocumentEditorProps) {
  const {defaultParams, onClose, onParamsChange, params, ...editorProps} = props

  return (
    <StandalonePaneRouterProvider
      // The params in memory (inspector, revisions, focused field, view) belong to one document
      key={`${editorProps.documentType}-${editorProps.documentId}`}
      defaultParams={defaultParams}
      onClose={onClose}
      onParamsChange={onParamsChange}
      params={params}
    >
      <DocumentEditorContent {...editorProps} />
    </StandalonePaneRouterProvider>
  )
})

function DocumentEditorContent(
  props: Omit<DocumentEditorProps, keyof StandalonePaneParamsOptions | 'onClose'>,
) {
  const {
    documentId,
    documentType,
    features,
    host: hostProp = DEFAULT_DOCUMENT_EDITOR_HOST,
    onFocusPath,
    templateName,
    templateParameters,
  } = props
  const publishedId = getPublishedId(documentId)
  const {resolveNewDocumentOptions} = useWorkspace().document
  const {selectedPerspectiveName, selectedVariantNames} = usePerspective()
  const selectedVariantName = getDefaultVariant(selectedVariantNames)
  const targetDocumentState = useTargetDocumentState(publishedId)
  useResetHistoryParams()
  const DocumentLayout = useDocumentEditorLayoutComponent()

  const {perspectivePicker, resizablePanes, reviewChanges} = features ?? {}
  const host = useMemo((): DocumentEditorHost => {
    const overrides = Object.fromEntries(
      Object.entries({perspectivePicker, resizablePanes, reviewChanges}).filter(
        ([, value]) => value !== undefined,
      ),
    )
    return Object.keys(overrides).length === 0
      ? hostProp
      : {...hostProp, features: {...hostProp.features, ...overrides}}
  }, [hostProp, perspectivePicker, resizablePanes, reviewChanges])

  const pane: DocumentEditorPane = useMemo(
    () => ({
      options: {id: documentId, type: documentType, template: templateName, templateParameters},
    }),
    [documentId, documentType, templateName, templateParameters],
  )

  // The templates reference inputs in the document may create documents from
  const templateItems = useMemo(
    () => resolveNewDocumentOptions({type: 'document', documentId, schemaType: documentType}),
    [documentId, documentType, resolveNewDocumentOptions],
  )
  const [templatePermissions] = useTemplatePermissions({templateItems})
  const referenceInputOptions = useMemo(
    () => ({initialValueTemplateItems: templatePermissions}),
    [templatePermissions],
  )

  // As in Structure's document pane: wait for the document a variant targets before wiring the
  // editor to it, and remount the editor when that target changes.
  if (selectedVariantName && targetDocumentState.status === 'resolving') {
    return LOADING
  }

  const creatableVariantTarget = getCreatableVariantTarget(targetDocumentState)
  const variantTargetKey = selectedVariantName
    ? `-${selectedVariantName}-${
        targetDocumentState.status === 'ready'
          ? (targetDocumentState.targetDocument?._id ?? 'none')
          : (creatableVariantTarget?.id ?? targetDocumentState.status)
      }`
    : ''

  return (
    <DocumentEditorRoot
      // Form state must not be reused across document types or perspectives
      key={`${documentType}-${documentId}-${selectedPerspectiveName || ''}${variantTargetKey}`}
      host={host}
      index={0}
      onFocusPath={onFocusPath}
      pane={pane}
      paneKey={`document-editor-${publishedId}`}
      referenceInputOptions={referenceInputOptions}
    >
      <Suspense fallback={LOADING}>
        {/* oxlint-disable-next-line react/static-components -- the middleware composes the layout */}
        <DocumentLayout documentId={documentId} documentType={documentType} />
      </Suspense>
    </DocumentEditorRoot>
  )
}
