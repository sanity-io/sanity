import {useCallback, useMemo} from 'react'
import {type TargetPerspective} from 'sanity'

import {useGetDefaultPerspective} from '../../core/perspective/useGetDefaultPerspective'
import {useSetPerspective} from '../../core/perspective/useSetPerspective'
import {type SetVariant} from '../../core/perspective/useSetVariant'
import {isReleaseDocument} from '../../core/releases/store/types'
import {getReleaseIdFromReleaseDocumentId} from '../../core/releases/util/getReleaseIdFromReleaseDocumentId'
import {useSingleDocRelease} from '../../core/singleDocRelease/context/SingleDocReleaseProvider'
import {isCardinalityOneRelease} from '../../core/util/releaseUtils'
import {usePaneRouter} from '../components/paneRouter/usePaneRouter'
import {usePaneVariant} from '../panes/document/usePaneVariant'

interface PerspectiveNavigator {
  /**
   * Navigate to the provided perspective.
   */
  navigate: (perspective: TargetPerspective) => void
  /**
   * Select a variant for this pane only (the navbar selects it for every pane), and the navbar's
   * perspective when one is given. Closes the scheduled draft open in this pane, which only holds a
   * version of the variant it was opened for.
   */
  setVariant: SetVariant
}

/**
 * Navigate between perspectives.
 * Must be used within a pane context.
 *
 * @internal
 */
export function usePerspectiveNavigator(): PerspectiveNavigator {
  const setPerspective = useSetPerspective()
  const {params, setParams} = usePaneRouter()
  const defaultPerspective = useGetDefaultPerspective()
  const {onSetScheduledDraftPerspective} = useSingleDocRelease()

  const navigate = useCallback(
    (perspective: TargetPerspective) => {
      if (isReleaseDocument(perspective) && isCardinalityOneRelease(perspective)) {
        onSetScheduledDraftPerspective(getReleaseIdFromReleaseDocumentId(perspective._id))
        return
      }

      if (perspective === 'published' && params?.historyVersion) {
        setParams({
          ...params,
          rev: params?.historyEvent || undefined,
          since: undefined,
          historyVersion: undefined,
        })
      }

      const newPerspective = isReleaseDocument(perspective)
        ? getReleaseIdFromReleaseDocumentId(perspective._id)
        : perspective === defaultPerspective
          ? ''
          : perspective

      if (params?.scheduledDraft) {
        setParams(
          {...params, scheduledDraft: undefined},
          // If we have a scheduled draft perspective, then we need to remove that one and set the new perspective.
          // We cannot do it in two passes, for example first set the paneParam and the use the `setPerspective`
          // because we will have a race condition in where the last state wins, but the last state won't have the previous change.
          // So we change the params and perspective in the same call.
          {perspective: newPerspective},
        )

        return
      }

      setPerspective(newPerspective)
    },
    [setPerspective, setParams, params, defaultPerspective, onSetScheduledDraftPerspective],
  )

  // A variant picked in a pane is the pane's own: the navbar picks the variant for every pane
  const {setVariant} = usePaneVariant()

  return useMemo(() => ({navigate, setVariant}), [navigate, setVariant])
}
