import {type ComponentType, use, useMemo, useState} from 'react'
import {DiffViewContext, ReferenceInputOptionsContext} from 'sanity/_singletons'

import {Dialog} from '../../../ui-components/dialog/Dialog'
import {type DocumentLayoutProps} from '../../config/types'
import {useCreatePathSyncChannel} from '../hooks/useCreatePathSyncChannel'
import {useDiffViewRouter} from '../hooks/useDiffViewRouter'
import {useDiffViewState} from '../hooks/useDiffViewState'
import {useScrollMirror} from '../hooks/useScrollMirror'
import {VersionModeHeader} from '../versionMode/components/VersionModeHeader'
import {DialogLayout} from './DialogLayout'
import {DiffViewPane} from './DiffViewPane'
import {EditReferenceLinkComponent} from './EditReferenceLinkComponent'
import {EmptyDiffViewPane} from './EmptyDiffViewPane'

export const DiffView: ComponentType<Pick<DocumentLayoutProps, 'documentId'>> = ({documentId}) => {
  const {documents, state, mode} = useDiffViewState()
  const {exitDiffView} = useDiffViewRouter()
  const syncChannel = useCreatePathSyncChannel()
  const [previousPaneElement, setPreviousPaneElement] = useState<HTMLElement | null>(null)
  const [nextPaneElement, setNextPaneElement] = useState<HTMLElement | null>(null)
  const referenceInputOptionsContext = use(ReferenceInputOptionsContext)

  const diffViewReferenceInputOptionsContext = useMemo(
    () => ({
      ...referenceInputOptionsContext,
      disableNew: true,
      EditReferenceLinkComponent,
    }),
    [referenceInputOptionsContext],
  )

  useScrollMirror([previousPaneElement, nextPaneElement])

  return (
    <ReferenceInputOptionsContext.Provider value={diffViewReferenceInputOptionsContext}>
      <Dialog
        id="diffView"
        width="auto"
        onClose={exitDiffView}
        padding={false}
        __unstable_hideCloseButton
      >
        {/* The comparison panes compose the document layouts again: disabling the diff view there
            keeps them from opening a dialog of their own and hides their openers. */}
        <DiffViewContext value={null}>
          <DialogLayout>
            {mode === 'version' && <VersionModeHeader documentId={documentId} state={state} />}
            {state === 'ready' && (
              <>
                <DiffViewPane
                  documentType={documents.previous.type}
                  documentId={documents.previous.id}
                  role="previous"
                  ref={setPreviousPaneElement}
                  scrollElement={previousPaneElement}
                  syncChannel={syncChannel}
                  compareDocument={documents.previous}
                />
                {documents.next ? (
                  <DiffViewPane
                    documentType={documents.next.type}
                    documentId={documents.next.id}
                    role="next"
                    ref={setNextPaneElement}
                    scrollElement={nextPaneElement}
                    syncChannel={syncChannel}
                    // The previous document's edit state is used to calculate the diff inroduced by the next document.
                    compareDocument={documents.previous}
                  />
                ) : (
                  <EmptyDiffViewPane />
                )}
              </>
            )}
          </DialogLayout>
        </DiffViewContext>
      </Dialog>
    </ReferenceInputOptionsContext.Provider>
  )
}
