import {type ReleaseDocument} from '@sanity/client'
import {useMemo} from 'react'

import {type ReleaseActionComponent} from '../../config/releases/actions'
import {useWorkspace} from '../../studio/workspace'
import {type DocumentInRelease} from '../tool/detail/types'

/**
 * Hook to get custom/configured release actions for a release
 *
 * @internal
 */
export function useCustomReleaseActions(
  release: ReleaseDocument,
  documents: DocumentInRelease[] = [],
): ReleaseActionComponent[] {
  const workspace = useWorkspace()

  const customReleaseActions = useMemo(() => {
    if (!workspace.releases?.actions) {
      return []
    }

    return workspace.releases.actions({
      release,
      documents,
    })
  }, [workspace, release, documents])

  return customReleaseActions
}
