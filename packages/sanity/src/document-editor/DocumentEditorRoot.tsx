import {type Path} from '@sanity/types'
import {fromString as pathFromString} from '@sanity/util/paths'
import {memo, type ReactNode, useMemo} from 'react'

import {ReferenceInputOptionsProvider} from '../core/form/studio/contexts/ReferenceInputOptions'
import {type TemplatePermissionsResult} from '../core/store/grants/templatePermissions'
import {CopyPasteProvider} from '../core/studio/copyPaste/CopyPasteProvider'
import {getPublishedId} from '../core/util/draftUtils'
import {usePaneRouter} from './hooks/usePaneRouter'
import {DocumentEditorProvider} from './provider/DocumentEditorProvider'
import {DocumentPerspectiveProvider} from './provider/DocumentPerspectiveProvider'
import {type DocumentEditorProviderProps} from './provider/types'

/** @internal */
export interface DocumentEditorRootReferenceInputOptions {
  /** The templates reference inputs may create documents from, with the user's permissions. */
  initialValueTemplateItems: TemplatePermissionsResult[] | undefined
}

/** @internal */
export interface DocumentEditorRootProps extends DocumentEditorProviderProps {
  /**
   * When set, reference inputs in the document open references in the pane router's child pane and
   * create documents from these templates. Without it, the reference input options around the
   * editor apply.
   */
  referenceInputOptions?: DocumentEditorRootReferenceInputOptions
}

/**
 * Everything the document editor needs around its document state: copy and paste, the perspective
 * that the pane's params open, the document state itself and the reference input options.
 *
 * @internal
 */
export const DocumentEditorRoot = memo(function DocumentEditorRoot(props: DocumentEditorRootProps) {
  const {children, referenceInputOptions, ...providerProps} = props

  return (
    <CopyPasteProvider>
      <DocumentPerspectiveProvider documentId={getPublishedId(providerProps.pane.options.id)}>
        <DocumentEditorProvider {...providerProps}>
          {referenceInputOptions ? (
            <DocumentEditorReferenceInputOptions
              initialValueTemplateItems={referenceInputOptions.initialValueTemplateItems}
            >
              {children}
            </DocumentEditorReferenceInputOptions>
          ) : (
            children
          )}
        </DocumentEditorProvider>
      </DocumentPerspectiveProvider>
    </CopyPasteProvider>
  )
})

function DocumentEditorReferenceInputOptions(
  props: DocumentEditorRootReferenceInputOptions & {children?: ReactNode},
) {
  const {children, initialValueTemplateItems} = props
  const {ReferenceChildLink, handleEditReference, groupIndex, routerPanesState} = usePaneRouter()
  const childParams = routerPanesState[groupIndex + 1]?.[0].params || {}
  const routerPanesStateLength = routerPanesState.length
  const {parentRefPath} = childParams

  const activePath: {path: Path; state: 'selected' | 'pressed' | 'none'} = useMemo(() => {
    return parentRefPath
      ? {
          path: pathFromString(parentRefPath),
          state:
            groupIndex >= routerPanesStateLength - 1
              ? 'none'
              : groupIndex >= routerPanesStateLength - 2
                ? 'selected'
                : 'pressed',
        }
      : {path: [], state: 'none'}
  }, [parentRefPath, groupIndex, routerPanesStateLength])

  return (
    // NOTE: this is a temporary location for this provider until we
    // stabilize the reference input options formally in the form builder
    <ReferenceInputOptionsProvider
      EditReferenceLinkComponent={ReferenceChildLink}
      onEditReference={handleEditReference}
      initialValueTemplateItems={initialValueTemplateItems}
      activePath={activePath}
    >
      {children}
    </ReferenceInputOptionsProvider>
  )
}
