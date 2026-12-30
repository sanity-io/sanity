import {useLayoutEffect} from 'react'
import {useRouter} from 'sanity/router'

import {usePerspective} from '../../perspective/usePerspective'
import {useActiveReleases} from '../../releases/store/useActiveReleases'
import {useDocumentPreviewStore} from '../../store/datastores'
import {useWorkspace} from '../../studio/workspace'
import {type StudioStateStore} from '../runtime/createStudioStateStore'

interface StudioStateSyncProps {
  store: StudioStateStore
}

/**
 * Keeps the runtime's view of the Studio current. A leaf of its own, so that navigating does not
 * render the provider and the plugins inside it again.
 *
 * @internal
 */
export const StudioStateSync = ({store}: StudioStateSyncProps) => {
  const workspace = useWorkspace()
  const perspective = usePerspective()
  const {byId: releases} = useActiveReleases()
  const router = useRouter()
  const previewStore = useDocumentPreviewStore()

  useLayoutEffect(() => {
    store.set({workspace, perspective, releases, router, previewStore})
  }, [store, workspace, perspective, releases, router, previewStore])

  return null
}
