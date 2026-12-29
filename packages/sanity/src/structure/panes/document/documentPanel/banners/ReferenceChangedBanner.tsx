import {CloseIcon} from '@sanity/icons/Close'
import {SyncIcon} from '@sanity/icons/Sync'
import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import {type Reference, type SanityDocument} from '@sanity/types'
import {fromString as pathFromString, get as pathGet} from '@sanity/util/paths'
import {useMemo} from 'react'
import {useSyncObservable} from 'react-rx'
import {concat, type Observable, of} from 'rxjs'
import {distinctUntilChanged, map} from 'rxjs/operators'
import {type EditStateFor, usePerspective} from 'sanity'
import {useTranslation} from 'sanity/i18n'
import {Text} from 'ui5'

import {useTargetScopeId} from '../../../../../core/hooks/useTargetScopeId'
import {isGoingToUnpublish} from '../../../../../core/releases/util/isGoingToUnpublish'
import {isPublishedPerspective} from '../../../../../core/releases/util/util'
import {useDocumentStore} from '../../../../../core/store/datastores'
import {getPublishedId} from '../../../../../core/util/draftUtils'
import {useFormBannersAllowed} from '../../../../../document-editor/banners/bannerConditions'
import {type DocumentBannerDescription} from '../../../../../document-editor/banners/types'
import {usePaneRouter} from '../../../../components/paneRouter/usePaneRouter'
import {structureLocaleNamespace} from '../../../../i18n'
import {useResolvedPanesList} from '../../../../structureResolvers/useResolvedPanesList'
import {isDocumentPaneNode} from '../../../../utils'
import {useDocumentPane} from '../../useDocumentPane'

interface ParentReferenceInfo {
  loading: boolean
  result?: {
    available: boolean
    refValue: string | undefined
  }
}

/**
 * In a child reference pane, the parent pane's reference field no longer points at the document
 * in this pane: it points at another document (Reload opens it), or it was cleared (Close goes
 * back to the parent).
 */
export function useReferenceChangedBanner(): DocumentBannerDescription | null {
  const allowed = useFormBannersAllowed()
  const {documentId: paneDocumentId} = useDocumentPane()
  const documentStore = useDocumentStore()
  const {selectedPerspectiveName} = usePerspective()
  const {params, groupIndex, routerPanesState, replaceCurrent, BackLink} = usePaneRouter()
  const {paneDataItems} = useResolvedPanesList()
  const routerReferenceId = routerPanesState.at(groupIndex)?.at(0)?.id
  const parentRefPath = params?.parentRefPath
  // Keyed on the string: a fresh path array per render would rebuild (and resubscribe) the
  // observable below on every render.
  const parentPath = useMemo(
    () => (parentRefPath ? pathFromString(parentRefPath) : null),
    [parentRefPath],
  )
  const {t} = useTranslation(structureLocaleNamespace)

  const parentPaneData = paneDataItems.find(
    (item) => item.groupIndex === groupIndex && item.siblingIndex === 0,
  )

  const parentPane = parentPaneData?.pane
  const parentId = parentPaneData?.itemId
  const parentGroupId = getPublishedId(parentId ?? '')

  const parentType =
    parentPane && isDocumentPaneNode(parentPane) ? parentPane.options.type : undefined

  const hasHistoryOpen = Boolean(parentPaneData?.params?.rev)

  // Only a child reference pane in the form view watches its parent. Otherwise the scope is looked
  // up for this pane's own document, which the pane's form already watches, so no other document
  // is queried.
  const watchesParent = allowed && Boolean(parentId && parentPath && parentType)
  const targetScopeId = useTargetScopeId({
    documentId: watchesParent ? parentGroupId : paneDocumentId,
    selectedPerspectiveName,
  })

  // This assumes the parent pane shares the same perspective as the referenced
  // document pane. This is true because all Structure panes share the same
  // perspective. It will need to be refactored if panes are given the ability
  // to control their own perspective.
  const publishedPerspectiveSelected =
    typeof selectedPerspectiveName !== 'undefined' &&
    isPublishedPerspective(selectedPerspectiveName)

  /**
   * Watches the reference field of the parent pane. This is only applicable to
   * child references (aka references-in-place).
   *
   * It utilizes the pane ID of the parent pane (which is a document ID) along
   * with the `parentRefPath` router param on the current pane to find the
   * current value of the reference field on the parent document.
   *
   * This is used to compare with the current pane's document ID. If the IDs
   * don't match then this banner should reveal itself.
   */
  const parentReferenceInfoObservable = useMemo((): Observable<ParentReferenceInfo> => {
    // short-circuit: the banner can't show now, or this document pane is not a child reference pane
    if (!watchesParent || !parentPath || !parentType) {
      return of({loading: false})
    }

    return concat(
      // emit a loading state instantly
      of({loading: true}),
      documentStore.pair.editState(parentGroupId, parentType, targetScopeId).pipe(
        map((editState): ParentReferenceInfo => {
          if (!editState.ready) {
            return {loading: true}
          }

          const parentDocument = selectDisplayedDocument(editState, publishedPerspectiveSelected)

          return {
            loading: false,
            result: {
              available: parentDocument !== null,
              refValue: pathGet<Reference>(parentDocument, parentPath)?._ref,
            },
          }
        }),
        distinctUntilChanged(
          (a, b) =>
            a.loading === b.loading &&
            a.result?.available === b.result?.available &&
            a.result?.refValue === b.result?.refValue,
        ),
      ),
    )
  }, [
    documentStore,
    parentGroupId,
    parentPath,
    parentType,
    publishedPerspectiveSelected,
    targetScopeId,
    watchesParent,
  ])

  // Kept synchronous: Reload navigates to `refValue` from this snapshot, so a
  // deferred value could point it at a stale parent reference.
  const parentReferenceInfo = useSyncObservable(parentReferenceInfoObservable, {loading: true})

  const shouldHide =
    !allowed ||
    // if `parentId` or `parentPath` is not present then this banner is n/a
    !parentId ||
    !parentPath ||
    !routerReferenceId ||
    // if viewing this pane via history, then hide
    hasHistoryOpen ||
    // if loading, hide
    parentReferenceInfo.loading ||
    // if the parent document is not available (e.g. due to permission denied or
    // not found) we don't want to display a warning here, but instead rely on the
    // parent view to display the appropriate message
    !parentReferenceInfo.result?.available ||
    // if the references are the same, then hide the reference changed banner
    parentReferenceInfo.result?.refValue === routerReferenceId

  if (shouldHide) return null

  const refValue = parentReferenceInfo.result?.refValue

  return {
    tone: 'caution',
    icon: WarningOutlineIcon,
    testId: 'reference-changed-banner',
    action: refValue
      ? {
          onClick: () => replaceCurrent({id: refValue, params: params as Record<string, string>}),
          icon: SyncIcon,
          text: t('banners.reference-changed-banner.reason-changed.reload-button.text'),
        }
      : {
          as: BackLink,
          icon: CloseIcon,
          text: t('banners.reference-changed-banner.reason-removed.close-button.text'),
        },
    content: (
      <Text size={1} weight="medium" as="div" trim={true} tone="caution">
        {refValue
          ? t('banners.reference-changed-banner.reason-changed.text')
          : t('banners.reference-changed-banner.reason-removed.text')}
      </Text>
    ),
  }
}

/**
 * Select the displayed document, mirroring the selection logic used by the
 * document pane.
 *
 * This is used to infer which member of the **referencing** document group to
 * watch for a disconnected reference.
 *
 * In a future iteration, this logic will be centralised.
 */
function selectDisplayedDocument(
  editState: EditStateFor,
  publishedPerspectiveSelected: boolean,
): SanityDocument | null {
  if (editState.version) {
    return isGoingToUnpublish(editState.version) ? editState.published : editState.version
  }

  if (publishedPerspectiveSelected) {
    return editState.published
  }

  return editState.draft ?? editState.published
}
