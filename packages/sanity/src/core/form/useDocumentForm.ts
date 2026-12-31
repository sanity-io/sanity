import {type SanityDocument} from '@sanity/client'
import {isActionEnabled} from '@sanity/schema/_internal'
import {useTelemetry} from '@sanity/telemetry/react'
import {
  type ObjectSchemaType,
  type Path,
  type SanityDocumentLike,
  type ValidationMarker,
} from '@sanity/types'
import {pathFor} from '@sanity/util/paths'
import throttle from 'lodash-es/throttle.js'
import {type RefObject, useCallback, useEffect, useInsertionEffect, useMemo, useRef} from 'react'
import {useSyncObservable} from 'react-rx'
import {distinctUntilChanged} from 'rxjs/operators'

import {useCanvasCompanionDoc} from '../canvas/actions/useCanvasCompanionDoc'
import {type ConnectionState, useConnectionState} from '../hooks/useConnectionState'
import {useDocumentIdStack} from '../hooks/useDocumentIdStack'
import {useDocumentOperation} from '../hooks/useDocumentOperation'
import {type DocumentSyncState, useDocumentSyncState} from '../hooks/useDocumentSyncState'
import {useEditState} from '../hooks/useEditState'
import {useReconnectingToast} from '../hooks/useReconnectingToast'
import {useSchema} from '../hooks/useSchema'
import {
  getCreatableVariantTarget,
  getPairTarget,
  getTargetSiblings,
  useTargetDocumentState,
} from '../hooks/useTargetDocumentState'
import {useTargetScopeId} from '../hooks/useTargetScopeId'
import {useValidationStatus} from '../hooks/useValidationStatus'
import {getDefaultVariant} from '../perspective/getDefaultVariant'
import {getSelectedPerspective} from '../perspective/getSelectedPerspective'
import {type ReleaseId} from '../perspective/types'
import {usePerspective} from '../perspective/usePerspective'
import {useDocumentVersions} from '../releases/hooks/useDocumentVersions'
import {useOnlyHasVersions} from '../releases/hooks/useOnlyHasVersions'
import {isReleaseDocument} from '../releases/store/types'
import {useActiveReleases} from '../releases/store/useActiveReleases'
import {isGoingToUnpublish} from '../releases/util/isGoingToUnpublish'
import {isPublishedPerspective, isReleaseScheduledOrScheduling} from '../releases/util/util'
import {usePresenceStore} from '../store/datastores'
import {type EditStateFor} from '../store/document/document-pair/editState'
import {type InitialValueState} from '../store/document/initialValue/types'
import {isNewDocument} from '../store/document/isNewDocument'
import {selectBaseVariant} from '../store/document/selectBaseVariant'
import {selectUpstreamVersion} from '../store/document/selectUpstreamVersion'
import {useDocumentValuePermissions} from '../store/grants/documentValuePermissions'
import {type PermissionCheckResult} from '../store/grants/types'
import {
  getDraftId,
  getPublishedId,
  getVersionFromId,
  getVersionId,
  isSystemBundle,
} from '../util/draftUtils'
import {EMPTY_ARRAY} from '../util/empty'
import {getBaseComparisonTarget} from '../util/getTargetDocument'
import {useUnique} from '../util/useUnique'
import {CreatedDraft} from './__telemetry__/form.telemetry'
import {getVariantUpstreamId} from './getVariantUpstreamId'
import {type PatchEvent} from './patch/PatchEvent'
import {shouldCompareWithBaseVariant} from './shouldCompareWithBaseVariant'
import {type NodeChronologyProps} from './store/types/nodes'
import {type StateTree} from './store/types/state'
import {type FormState, useFormState} from './store/useFormState'
import {type OnPathFocusPayload} from './types/inputProps'
import {useDocumentViewHistory} from './useDocumentViewHistory'
import {useBindFormBuilderState, useFormBuilderState} from './useFormBuilderState'
import {toMutationPatches} from './utils/mutationPatch'

interface DocumentFormOptions {
  documentType: string
  documentId: string
  releaseId?: ReleaseId
  initialValue?: InitialValueState
  initialFocusPath?: Path
  selectedPerspectiveName?: ReleaseId | 'published'
  readOnly?: boolean | ((editState: EditStateFor) => boolean)
  /**
   * Usually the historical _rev value selected, if not defined, it will use the current document value
   * so no comparison will be done.
   */
  comparisonValue?:
    | Partial<SanityDocument>
    | ((editState: EditStateFor) => Partial<SanityDocument>)
    | null
  onFocusPath?: (path: Path) => void
  changesOpen?: boolean
  /**
   * Callback that allows to transform the value before it's passed to the form
   * used by the <DocumentPaneProvider > to display the history values.
   */
  getFormDocumentValue?: (value: SanityDocumentLike, editState: EditStateFor) => SanityDocumentLike
  displayInlineChanges?: boolean
  /**
   * Whether the form is displaying a historical revision (e.g. via "Review
   * changes"). When `true`, the live document's validation markers are not
   * applied, since they describe the editable draft/published document rather
   * than the read-only revision being viewed.
   */
  isOlderRevision?: boolean
  /**
   * Marks the fields that differ from this value, in place of the base variant. The comparison
   * view passes the Reference side, so its Comparing with side marks what differs from it. `null`
   * marks nothing; undefined keeps the base variant.
   */
  fieldMarkBase?: Partial<SanityDocument> | null
}
interface DocumentFormValue extends NodeChronologyProps {
  /**
   * `EditStateFor` for the displayed document.
   * */
  editState: EditStateFor
  /**
   *  `EditStateFor` for the displayed document's upstream version.
   */
  upstreamEditState: EditStateFor
  connectionState: ConnectionState
  /**
   * Staged signal for whether the document's edits are reaching the
   * server. `pending` warns; `stalled` means editing is locked.
   */
  syncState: DocumentSyncState
  collapsedFieldSets: StateTree<boolean> | undefined
  collapsedPaths: StateTree<boolean> | undefined
  openPath: Path

  ready: boolean
  value: SanityDocumentLike
  formState: FormState | null
  focusPath: Path
  validation: ValidationMarker[]
  permissions: PermissionCheckResult | undefined
  isPermissionsLoading: boolean
  onBlur: (blurredPath: Path) => void
  onFocus: (_nextFocusPath: Path, payload?: OnPathFocusPayload) => void
  onSetCollapsedPath: (path: Path, collapsed: boolean) => void
  onSetActiveFieldGroup: (path: Path, groupName: string) => void
  onSetCollapsedFieldSet: (path: Path, collapsed: boolean) => void
  onChange: (event: PatchEvent) => void
  onPathOpen: (path: Path) => void
  onProgrammaticFocus: (nextPath: Path) => void
  formStateRef: RefObject<FormState | null>
  schemaType: ObjectSchemaType
}

/**
 * @internal
 * Hook for creating a form state and combine it with the <FormBuilder>.
 * It will handle the connection state, edit state, validation, and presence.
 *
 * Use this as a base point to create your own form.
 */
export function useDocumentForm(options: DocumentFormOptions): DocumentFormValue {
  const {
    documentType,
    getFormDocumentValue,
    documentId,
    initialValue,
    changesOpen = false,
    comparisonValue: comparisonValueRaw,
    releaseId,
    initialFocusPath,
    selectedPerspectiveName,
    readOnly: readOnlyProp,
    onFocusPath,
    displayInlineChanges,
    isOlderRevision,
    fieldMarkBase,
  } = options
  const schema = useSchema()
  const presenceStore = usePresenceStore()
  const {data: releases} = useActiveReleases()
  const {versions: documentVersionStubs, loading: documentVersionsLoading} = useDocumentVersions({
    documentId,
  })
  const {selectedVariantNames, bundle} = usePerspective()
  const selectedVariantName = getDefaultVariant(selectedVariantNames)
  const targetDocumentState = useTargetDocumentState(documentId)
  const creatableVariantTarget = getCreatableVariantTarget(targetDocumentState)
  const canCreateVariantDraft = Boolean(creatableVariantTarget && initialValue?.value)
  const isVariantTarget =
    targetDocumentState.status === 'ready' && targetDocumentState.variant !== undefined

  const schemaType = schema.get(documentType) as ObjectSchemaType | undefined
  if (!schemaType) {
    throw new Error(`Schema type for '${documentType}' not found`)
  }
  const liveEdit = Boolean(schemaType.liveEdit)

  const telemetry = useTelemetry()

  const onlyHasVersions = useOnlyHasVersions({documentId})

  const targetScopeId = useTargetScopeId({documentId, selectedPerspectiveName})

  const editState = useEditState(documentId, documentType, 'default', targetScopeId)

  const connectionState = useConnectionState(documentId, documentType, targetScopeId)
  useReconnectingToast(connectionState === 'reconnecting')

  // Staged signal for "the document's edits aren't reaching the server".
  // `stalled` means it's been unsynced long enough that we lock editing to
  // stop the user piling more changes onto a document that isn't syncing.
  const syncState = useDocumentSyncState(documentId, documentType, targetScopeId)

  const value: SanityDocumentLike = useMemo(() => {
    const baseValue = initialValue?.value || {_id: documentId, _type: documentType}
    // When a variant-scoped version was resolved, the editable document is always the version
    // document, regardless of which bundle (published/drafts/release) the variant belongs to.
    if (isVariantTarget || creatableVariantTarget) {
      return editState.version || baseValue
    }
    // Only treat releaseId as an actual release/anonymous bundle if it's not a system bundle ('published' or 'drafts')
    // System bundles are handled by subsequent conditions below
    if (releaseId && !isSystemBundle(releaseId)) {
      // in cases where the current version is going to be unpublished, we need to show the published document
      // this way, instead of showing the version that will stop existing, we show instead the published document with a fall back
      if (editState.version && isGoingToUnpublish(editState.version)) {
        return editState.published || baseValue
      }
      return editState.version || editState.draft || editState.published || baseValue
    }
    if (selectedPerspectiveName && isPublishedPerspective(selectedPerspectiveName)) {
      return (
        editState.published ||
        (liveEdit
          ? // If it's live edit and published perspective, add the initialValue
            baseValue
          : // If it's not live edit, the form needs to be empty in the draft state, don't show the initialValue
            {_id: documentId, _type: documentType})
      )
    }
    // we have either a selected perspective that's not a release,
    // or no version is selected, but there are only versions,
    // so it should default to the version it finds
    if (selectedPerspectiveName || onlyHasVersions) {
      return editState.version || editState.draft || editState.published || baseValue
    }
    return editState?.draft || editState?.published || baseValue
  }, [
    isVariantTarget,
    creatableVariantTarget,
    documentId,
    documentType,
    editState.draft,
    editState.published,
    editState.version,
    initialValue,
    releaseId,
    liveEdit,
    selectedPerspectiveName,
    onlyHasVersions,
  ])

  const {validation: validationRaw} = useValidationStatus(value._id, documentType, {
    listener: 'document',
  })

  // Validation is computed against the live editable document (draft/published/
  // version). When viewing a historical revision those markers don't describe
  // what's on screen, so don't surface them on the read-only revision.
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  const validation = useUnique(
    isOlderRevision ? (EMPTY_ARRAY as ValidationMarker[]) : validationRaw,
  )

  const {previousId: stackUpstreamId} = useDocumentIdStack({
    strict: true,
    displayed: value,
    documentId,
    editState,
  })
  // A variant's draft and published version have the variant's own upstream, which the id stack,
  // built on the base pair, cannot see: it would compare them with the base published version.
  const variantUpstreamId = getVariantUpstreamId(targetDocumentState, value._id)
  const upstreamId = variantUpstreamId === undefined ? stackUpstreamId : variantUpstreamId

  // No `getTargetScopeId(useTargetDocumentState())` here: this targets the upstream document in the document id
  // stack (derived from `upstreamId`), not the document targeted by the selected perspective.
  const upstreamEditStateRaw = useEditState(
    documentId,
    documentType,
    'default',
    getVersionFromId(upstreamId ?? ''),
  )
  // With no upstream version at all, nothing is compared: the base pair the edit state falls back
  // to is not this document's upstream.
  const upstreamEditState = useMemo(
    () =>
      upstreamId === null
        ? {...upstreamEditStateRaw, draft: null, published: null, version: null}
        : upstreamEditStateRaw,
    [upstreamEditStateRaw, upstreamId],
  )

  const shouldCompareBaseVariant = shouldCompareWithBaseVariant(
    targetDocumentState,
    isOlderRevision,
  )

  const baseVariantTarget = useMemo(
    () =>
      shouldCompareBaseVariant
        ? // The nearest base version, not only the base in the exact slot: a variant draft of a
          // published-only document compares with the base published version.
          getBaseComparisonTarget({bundle, documentVersions: documentVersionStubs})
        : undefined,
    [bundle, shouldCompareBaseVariant, documentVersionStubs],
  )

  const baseVariantEditState = useEditState(
    documentId,
    documentType,
    'default',
    shouldCompareBaseVariant ? baseVariantTarget?._system.scopeId : targetScopeId,
  )

  const comparisonValue = useMemo(() => {
    if (typeof comparisonValueRaw === 'function') {
      return comparisonValueRaw(upstreamEditState)
    }
    return comparisonValueRaw
  }, [comparisonValueRaw, upstreamEditState])

  const baseVariant =
    fieldMarkBase === undefined
      ? selectBaseVariant(baseVariantEditState, baseVariantTarget?._id)
      : fieldMarkBase

  const presence$ = useMemo(
    () =>
      presenceStore
        .documentPresence(value._id, {excludeVersions: true})
        .pipe(
          distinctUntilChanged(
            (prev, next) =>
              prev.length === next.length &&
              prev.every(
                (p, i) =>
                  p.sessionId === next[i].sessionId &&
                  p.lastActiveAt === next[i].lastActiveAt &&
                  p.path === next[i].path,
              ),
          ),
        ),
    [presenceStore, value._id],
  )
  // Kept synchronous: presence emits per collaborator report with no incoming
  // rate limit, and deferred delivery lets a sustained burst restart the
  // in-flight render pass indefinitely — the pane never settles while the
  // burst lasts. Synchronous delivery commits every update, so rendering
  // always makes progress.
  const presence = useSyncObservable(presence$, [])

  const requiredPermission = value._createdAt ? 'update' : 'create'
  const targetDocumentId = useMemo(() => {
    // If the document exists, use that target document id.
    // This takes into account the variant ids where the id is opaque.
    if (targetDocumentState.status === 'ready' && targetDocumentState.targetDocument) {
      return targetDocumentState.targetDocument._id
    }
    // A creatable missing draft variant: the document doesn't exist yet, but its id is
    // server-advertised — permissions must be checked against it, not a bundle-derived base id.
    if (creatableVariantTarget) {
      return creatableVariantTarget.id
    }
    if (bundle === 'published') {
      return getPublishedId(documentId)
    }
    if (bundle === 'drafts') {
      // in cases where there is a draft in a live edit, we need to use it so that it can be published
      // in case if the user has permissions to do so otherwise just use the published id
      if (liveEdit) {
        return editState.draft?._id || getPublishedId(documentId)
      }
      return getDraftId(documentId)
    }
    return getVersionId(getPublishedId(documentId), bundle)
  }, [
    targetDocumentState,
    creatableVariantTarget,
    bundle,
    documentId,
    liveEdit,
    editState.draft?._id,
  ])

  // Published documents have a null or absent `_system.bundleId`, and so do variants of published,
  // whose ids (`versions.<scopeId>.<groupId>`) say nothing about the lane they belong to.
  const targetVersionStub = documentVersionStubs.find((version) => version._id === targetDocumentId)
  const isPublishedTarget = Boolean(targetVersionStub) && !targetVersionStub?._system.bundleId

  const docPermissionsInput = useMemo(() => {
    return {
      ...value,
      _id: targetDocumentId,
    }
  }, [value, targetDocumentId])

  const [permissions, isPermissionsLoading] = useDocumentValuePermissions({
    document: docPermissionsInput,
    permission: requiredPermission,
  })

  const isNonExistent = !value?._id

  const ready =
    connectionState === 'connected' &&
    editState.ready &&
    !initialValue?.loading &&
    !documentVersionsLoading

  const selectedPerspective = useMemo(() => {
    return getSelectedPerspective(selectedPerspectiveName, releases)
  }, [selectedPerspectiveName, releases])

  const isReleaseLocked = useMemo(
    () =>
      isReleaseDocument(selectedPerspective)
        ? isReleaseScheduledOrScheduling(selectedPerspective)
        : false,
    [selectedPerspective],
  )
  const {isLockedByCanvas} = useCanvasCompanionDoc(value._id)

  const readOnly = useMemo(() => {
    const hasNoPermission = !isPermissionsLoading && !permissions?.granted
    const updateActionDisabled = !isActionEnabled(schemaType, 'update')
    const createActionDisabled = isNonExistent && !isActionEnabled(schemaType, 'create')
    const reconnecting = connectionState === 'reconnecting'
    const isLocked = editState.transactionSyncLock?.enabled
    // Lock once edits have stalled, and keep it locked while a failed
    // commit is being retried (`recovering`) — we're not in sync yet.
    const syncBlocked = syncState === 'stalled' || syncState === 'recovering'
    const willBeUnpublished = value ? isGoingToUnpublish(value) : false

    // When a variant is requested but its target has not resolved (still resolving, missing, or
    // an invalid selection), editing must be blocked so patches can never fall back to the base
    // draft/published pair. The document pane additionally gates mounting on resolution, but this
    // hook is also used outside the gated pane (e.g. DiffViewPane). Exception: a creatable
    // missing draft variant with a caller-supplied seed — the pair is checked out at the
    // server-advertised id and typing creates the document there, so the regular read-only rules
    // below apply instead.
    if (selectedVariantName && targetDocumentState.status !== 'ready' && !canCreateVariantDraft) {
      return true
    }

    // When editing a resolved variant-scoped version, the document id intentionally doesn't match
    // the selected bundle/perspective (variant docs live under `versions.<scopeId>.<publishedId>`),
    // so the perspective/bundle-mismatch guards below must be skipped. The creatable missing
    // draft variant shares that property before its target resolves: the first keystroke's
    // optimistic create puts a version at the opaque draft scope while the state is still
    // `variant-missing`, and without the exemption the `onlyHasVersions` guard would flip the
    // form read-only mid-typing on groups with no base draft/published.
    if (!isVariantTarget && !canCreateVariantDraft) {
      // in cases where the document has no draft or published, but has a version,
      // and that version doesn't match current pinned version
      // we disable editing
      if (
        editState.version &&
        !editState.draft &&
        !editState.published &&
        onlyHasVersions &&
        selectedPerspectiveName !== getVersionFromId(editState.version._id) &&
        isNewDocument(editState) === false
      ) {
        return true
      }

      if (!liveEdit && selectedPerspectiveName === 'published') {
        return true
      }

      // If a release is selected, validate that the document id matches the selected release id.
      //
      // If the user is viewing a new document (a document that exists locally, but has not yet been
      // created in the dataset), they are permitted to edit it, regardless of which perspective was
      // selected when they created it. This will cause it to be created in the dataset, attached to
      // the currently selected perspective.
      if (
        releaseId &&
        getVersionFromId(value._id) !== releaseId &&
        isNewDocument(editState) === false
      ) {
        return true
      }
    }

    // A published document is only editable when the schema is live edit. The published
    // perspective check above never sees a variant of published: variant targets skip it, and a
    // form pinned to the variant's own scope (the diff view panes) selects that scope id instead.
    if (!liveEdit && isPublishedTarget) {
      return true
    }

    // in cases where the document has drafts but the schema is live edit, there is a risk of data loss, so we disable editing in this case
    if (liveEdit && getTargetSiblings(targetDocumentState)?.draft) {
      return true
    }

    const isReadOnly =
      !ready ||
      isLockedByCanvas ||
      hasNoPermission ||
      updateActionDisabled ||
      createActionDisabled ||
      reconnecting ||
      isLocked ||
      syncBlocked ||
      willBeUnpublished ||
      isReleaseLocked

    if (isReadOnly) return true
    if (typeof readOnlyProp === 'function') return readOnlyProp(editState)
    return Boolean(readOnlyProp)
  }, [
    isPermissionsLoading,
    isLockedByCanvas,
    permissions?.granted,
    schemaType,
    isNonExistent,
    connectionState,
    editState,
    value,
    onlyHasVersions,
    selectedPerspectiveName,
    liveEdit,
    isPublishedTarget,
    releaseId,
    selectedVariantName,
    targetDocumentState,
    isVariantTarget,
    canCreateVariantDraft,
    ready,
    isReleaseLocked,
    readOnlyProp,
    syncState,
  ])

  // For variant flows, pass the full target (not just the scope id) so the store keeps the
  // operations guarded while the target is unresolved or missing, instead of falling back to the
  // base pair. Non-variant flows keep the deterministic version name: their ids are derivable, so
  // resolution never blocks them (and the store's self-derived guard still covers a requested
  // version that doesn't exist).
  const {patch} = useDocumentOperation(
    documentId,
    documentType,
    selectedVariantName ? getPairTarget(targetDocumentState) : targetScopeId,
  )

  const patchRef = useRef<(event: PatchEvent) => void>(() => {
    throw new Error(
      'Attempted to patch the Sanity document during initial render or in an `useInsertionEffect`. Input components should only call `onChange()` in a useEffect or an event handler.',
    )
  })
  const handleChange = (event: PatchEvent) => patchRef.current(event)

  useInsertionEffect(() => {
    // which would otherwise be read-only.
    if (readOnly) {
      patchRef.current = () => {
        throw new Error('Attempted to patch a read-only document')
      }
    } else if (patch.disabled) {
      // The store disabled the patch operation (target unresolved or missing, transient pair
      // setup). Surfacing it here mirrors the read-only guard: never let a patch silently reach
      // the wrong document.
      patchRef.current = () => {
        throw new Error(
          `Attempted to patch a document with a disabled patch operation (${patch.disabled})`,
        )
      }
    } else {
      // note: this needs to happen in an insertion effect to make sure we're ready to receive patches from child components when they run their effects initially
      // in case they do e.g. `useEffect(() => props.onChange(set("foo")), [])`
      // Note: although we discourage patch-on-mount, we still support it.
      patchRef.current = (event: PatchEvent) => {
        // when creating a new draft
        if (!editState.draft && !editState.published) {
          telemetry.log(CreatedDraft)
        }

        patch.execute(toMutationPatches(event.patches), initialValue?.value)
      }
    }
  }, [editState.draft, editState.published, initialValue, patch, telemetry, readOnly])

  const formDocumentValue = useMemo(() => {
    if (getFormDocumentValue) return getFormDocumentValue(value, editState)
    return value
  }, [editState, getFormDocumentValue, value])

  const hasUpstreamVersion = selectUpstreamVersion(upstreamEditState) !== null
  const hasBaseVariant = baseVariant !== null

  const formBuilderState = useFormBuilderState({initialFocusPath, onFocusPath})

  const formState = useFormState({
    schemaType,
    documentValue: formDocumentValue,
    readOnly,
    comparisonValue: comparisonValue || value,
    baseVariantValue: baseVariant ?? undefined,
    hasBaseVariant,
    focusPath: formBuilderState.focusPath,
    openPath: formBuilderState.openPath,
    perspective: selectedPerspective,
    collapsedPaths: formBuilderState.collapsedPaths,
    presence,
    validation,
    collapsedFieldSets: formBuilderState.collapsedFieldSets,
    fieldGroupState: formBuilderState.fieldGroupState,
    changesOpen,
    hasUpstreamVersion,
    displayInlineChanges,
  })

  useBindFormBuilderState(formBuilderState, formState, ready)

  useDocumentViewHistory({editState})

  const updatePresence = useCallback(
    (nextFocusPath: Path, payload?: OnPathFocusPayload) => {
      presenceStore.setLocation([
        {
          type: 'document',
          documentId: value._id,
          path: nextFocusPath,
          lastActiveAt: new Date().toISOString(),
          selection: payload?.selection,
        },
      ])
    },
    [presenceStore, value._id],
  )

  // Announce presence on the document root when the form mounts
  useEffect(() => {
    updatePresence(EMPTY_ARRAY)
  }, [updatePresence])

  const updatePresenceThrottled = useMemo(
    () => throttle(updatePresence, 1000, {leading: true, trailing: true}),
    [updatePresence],
  )

  useEffect(() => {
    return () => {
      updatePresenceThrottled.cancel()
    }
  }, [updatePresenceThrottled])

  const handleFocus = (nextFocusPath: Path, payload?: OnPathFocusPayload) => {
    formBuilderState.onPathFocus(nextFocusPath)
    updatePresenceThrottled(pathFor(nextFocusPath), payload)
  }

  const handleBlur = (blurredPath: Path) => {
    formBuilderState.onPathBlur(blurredPath)
    // Move presence to the document root (no specific field).
    // DocumentPanelHeader renders these — see document-level-presence cluster.
    updatePresenceThrottled(EMPTY_ARRAY)
  }

  return {
    editState,
    upstreamEditState,
    connectionState,
    syncState,
    focusPath: formBuilderState.focusPath,
    validation,
    ready,
    value,
    formState,
    permissions,
    isPermissionsLoading,
    formStateRef: formBuilderState.formStateRef,
    hasUpstreamVersion,
    hasBaseVariant,

    collapsedFieldSets: formBuilderState.collapsedFieldSets,
    collapsedPaths: formBuilderState.collapsedPaths,
    openPath: formBuilderState.openPath,
    schemaType,
    onChange: handleChange,
    onPathOpen: formBuilderState.onPathOpen,
    onProgrammaticFocus: formBuilderState.onProgrammaticFocus,
    onBlur: handleBlur,
    onFocus: handleFocus,
    onSetActiveFieldGroup: formBuilderState.onFieldGroupSelect,
    onSetCollapsedPath: formBuilderState.onSetPathCollapsed,
    onSetCollapsedFieldSet: formBuilderState.onSetFieldSetCollapsed,
  }
}
