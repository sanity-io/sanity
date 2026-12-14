import {useTelemetry} from '@sanity/telemetry/react'
import {useToast} from '@sanity/ui/toast'
import {use, useCallback, useLayoutEffect, useMemo, useRef} from 'react'
import {DiffViewContext, DocumentPaneContext} from 'sanity/_singletons'

import {type DocumentLayoutProps} from '../../config/types'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {useWorkspace} from '../../studio/workspace'
import {type DocumentVariantType, getDocumentVariantType} from '../../util/getDocumentVariantType'
import {
  DiffViewDocumentSelectionChanged,
  DiffViewEntered,
  DiffViewExited,
} from '../__telemetry__/diffView.telemetry'
import {useCompareVersionsDocuments} from '../hooks/useCompareVersionsDocuments'
import {useDiffViewOwnership, useIsDiffViewOwner} from '../hooks/useDiffViewOwnership'
import {type NavigateDiffView, useDiffViewRouter} from '../hooks/useDiffViewRouter'
import {
  type DiffViewStateErrorWithInput,
  selectActiveTransition,
  useDiffViewState,
} from '../hooks/useDiffViewState'
import {diffViewLocaleNamespace} from '../i18n'
import {type DiffViewContextValue} from '../types/diffViewContext'
import {DiffView} from './DiffView'

function ParamsErrorDescription({errors}: {errors: DiffViewStateErrorWithInput[]}) {
  const {t} = useTranslation(diffViewLocaleNamespace)
  return (
    <ul>
      {errors.map(([error, input]) => (
        <li key={error}>
          {t(`compare-version.error.${error}`, {
            input,
          })}
        </li>
      ))}
    </ul>
  )
}

function paramsErrorDescription(errors: DiffViewStateErrorWithInput[]) {
  return <ParamsErrorDescription errors={errors} />
}

/**
 * The `sanity/diff-view` plugin's document layout. It provides `DiffViewContext` to the document
 * and opens the diff view dialog from the URL. Below a diff view that is already mounted, or one
 * that is disabled (`null`), it only renders the document.
 */
export default function DiffViewDocumentLayout(props: DocumentLayoutProps) {
  if (use(DiffViewContext) !== undefined) {
    return props.renderDefault(props)
  }

  return <DiffViewDocumentLayoutProvider {...props} />
}

function DiffViewDocumentLayoutProvider(props: DocumentLayoutProps) {
  const {documentId, documentType, renderDefault} = props
  const toast = useToast()
  const {t} = useTranslation(diffViewLocaleNamespace)
  const {log} = useTelemetry()
  const isOwnerOf = useDiffViewOwnership(documentId)
  const {isActive, documents} = useDiffViewState({
    onParamsError: (errors) => {
      toast.push({
        id: 'diffViewParamsParsingError',
        status: 'error',
        title: t('compare-version.error.invalidParams.title'),
        description: paramsErrorDescription(errors),
      })
    },
    onActiveChanged: (previousState, state) => {
      if (selectActiveTransition(previousState, state) === 'entered') {
        if (!isOwnerOf(state.documents?.previous.id)) return
        log(DiffViewEntered, {
          documentVariantTypes: documentIdsToVariantTypes([
            state.documents?.previous.id,
            state.documents?.next?.id,
          ]),
        })
        return
      }

      if (
        selectActiveTransition(previousState, state) === 'exited' &&
        typeof previousState !== 'undefined' &&
        isOwnerOf(previousState.documents?.previous.id)
      ) {
        log(DiffViewExited, {
          documentVariantTypes: documentIdsToVariantTypes([
            previousState.documents?.previous.id,
            previousState.documents?.next?.id,
          ]),
        })
      }
    },
    onTargetDocumentsChanged: (previousState, state) => {
      if (typeof previousState === 'undefined' || !isOwnerOf(state.documents?.previous.id)) {
        return
      }

      log(DiffViewDocumentSelectionChanged, {
        previousDocumentVariantTypes: documentIdsToVariantTypes([
          previousState.documents?.previous.id,
          previousState.documents?.next?.id,
        ]),
        documentVariantTypes: documentIdsToVariantTypes([
          state.documents?.previous.id,
          state.documents?.next?.id,
        ]),
      })
    },
  })

  const isOwner = useIsDiffViewOwner(isOwnerOf, documents?.previous.id)
  const value = useDiffViewContextValue({documentId, documentType})

  return (
    <>
      <DiffViewContext value={value}>{renderDefault(props)}</DiffViewContext>
      {isActive && isOwner && <DiffView documentId={documentId} />}
    </>
  )
}

/**
 * Builds a context value whose functions keep their identity, so the field action and the other
 * openers that read it re-render only when "Compare versions" becomes available or unavailable,
 * not on every router state change.
 */
function useDiffViewContextValue({
  documentId,
  documentType,
}: {
  documentId: string
  documentType: string
}): DiffViewContextValue {
  const documentPane = use(DocumentPaneContext)
  const diffViewRouter = useDiffViewRouter()
  const compareVersionsDocuments = useCompareVersionsDocuments({
    displayed: documentPane?.displayed,
    documentId,
    editState: documentPane?.editState ?? null,
  })
  const workspaceBeta = useWorkspace().beta
  // With Variants on, the comparison can open on the displayed version alone: the document group
  // inventory's picker fills the other side.
  const compareWithoutPrevious =
    Boolean(workspaceBeta?.variants?.enabled) &&
    workspaceBeta?.documentGroupInventory?.enabled === true
  const openVersionId = documentPane?.value?._id

  const latest = useRef({compareVersionsDocuments, diffViewRouter, documentType, openVersionId})
  useLayoutEffect(() => {
    latest.current = {compareVersionsDocuments, diffViewRouter, documentType, openVersionId}
  })

  const navigateDiffView = useCallback<NavigateDiffView>(
    (options) => latest.current.diffViewRouter.navigateDiffView(options),
    [],
  )

  const compareVersions = useCallback(() => {
    const current = latest.current

    if (typeof current.compareVersionsDocuments !== 'undefined') {
      current.diffViewRouter.navigateDiffView({
        mode: 'version',
        previousDocument: {
          type: current.documentType,
          id: current.compareVersionsDocuments.previousId,
        },
        nextDocument: {type: current.documentType, id: current.compareVersionsDocuments.nextId},
      })
      return
    }

    if (typeof current.openVersionId === 'string') {
      // Nothing comes before the open version: open the view with it alone, and let the next
      // side be picked there. Clear a next side left in the URL, so that side opens empty.
      current.diffViewRouter.navigateDiffView({
        mode: 'version',
        previousDocument: {type: current.documentType, id: current.openVersionId},
        nextDocument: null,
      })
    }
  }, [])

  const canCompare =
    typeof compareVersionsDocuments !== 'undefined' ||
    (compareWithoutPrevious && typeof openVersionId === 'string')

  return useMemo(
    () => ({navigateDiffView, compareVersions: canCompare ? compareVersions : undefined}),
    [canCompare, compareVersions, navigateDiffView],
  )
}

function documentIdsToVariantTypes(ids: (string | undefined)[]): DocumentVariantType[] {
  return ids.filter((id) => typeof id === 'string').map(getDocumentVariantType)
}
