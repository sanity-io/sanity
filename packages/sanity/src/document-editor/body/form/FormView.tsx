import {focusFirstDescendant} from '@sanity/ui'
import {
  type FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type RefAttributes,
  use,
  useEffectEvent,
} from 'react'
import {tap} from 'rxjs/operators'
import {PaneRouterContext} from 'sanity/_singletons'
import {Spinner, Text, Flex, Box} from 'ui5'

import {Delay} from '../../../core/components/Delay'
import {FormContainer} from '../../../core/form/components/layout/FormContainer'
import {FormRow} from '../../../core/form/components/layout/FormRow'
import {createPatchChannel, type PatchMsg} from '../../../core/form/patch/PatchChannel'
import {FormBuilder} from '../../../core/form/studio/FormBuilder'
import {type FormDocumentValue} from '../../../core/form/types/formDocumentValue'
import {fromMutationPatches} from '../../../core/form/utils/mutationPatch'
import {useConditionalToast} from '../../../core/hooks/useConditionalToast'
import {getTargetScopeId} from '../../../core/hooks/useTargetDocumentState'
import {useTranslation} from '../../../core/i18n/hooks/useTranslation'
import {documentEditorLocaleNamespace} from '../../../core/i18n/localeNamespaces'
import {usePerspective} from '../../../core/perspective/usePerspective'
import {PresenceOverlay} from '../../../core/presence/overlay/PresenceOverlay'
import {useDocumentStore} from '../../../core/store/datastores'
import {
  type DocumentMutationEvent,
  type DocumentRebaseEvent,
} from '../../../core/store/document/buffered-doc/types'
import {useDocumentPresence} from '../../../core/store/presence/useDocumentPresence'
import {CREATE_VARIANT_PARAM} from '../../constants'
import {useDocumentEditor} from '../../hooks/useDocumentEditor'
import {useDocumentTitle} from '../../hooks/useDocumentTitle'
import {useDocumentTitleField} from '../../hooks/useDocumentTitleField'
import {isDocumentLoading} from '../../isDocumentLoading'
import {FormHeader} from './FormHeader'

interface FormViewProps {
  hidden: boolean
  margins: [number, number, number, number]
}

// oxlint-disable-next-line no-deprecated -- will fix in follow up PR
const preventDefault = (ev: FormEvent) => ev.preventDefault()

export function FormView(props: FormViewProps & RefAttributes<HTMLFormElement>) {
  const {ref, hidden, margins} = props

  const {
    collapsedFieldSets,
    collapsedPaths,
    displayed: value,
    editState,
    documentId,
    documentType,
    fieldActions,
    onChange,
    validation,
    ready,
    formState,
    onFocus,
    connectionState,
    onBlur,
    onSetCollapsedPath,
    onPathOpen,
    onSetCollapsedFieldSet,
    onSetActiveFieldGroup,
    openPath,
    compareValue,
    hasUpstreamVersion,
    focusPath,
    syncState,
    targetDocumentState,
    revisionId,
  } = useDocumentEditor()
  const {selectedPerspective} = usePerspective()
  const documentStore = useDocumentStore()
  // The scope of the document targeted by the selected perspective (undefined while the target is
  // resolving or when the draft/published pair applies).
  const scopeId = getTargetScopeId(targetDocumentState)
  const presence = useDocumentPresence(documentId)
  const {title} = useDocumentTitle()
  const titleField = useDocumentTitleField()
  // The `patchChannel` is an INTERNAL publish/subscribe channel that we use to notify form-builder
  // nodes about both remote and local patches.
  // - Used by the Portable Text input to modify selections.
  // - Used by `withDocument` to reset value.
  const [patchChannel] = useState(() => createPatchChannel())

  const isLocked = editState?.transactionSyncLock?.enabled
  const {t} = useTranslation(documentEditorLocaleNamespace)

  const conditionalToastParams = useMemo(
    () => ({
      id: `sync-lock`,
      status: 'warning' as const,
      enabled: isLocked,
      title: t('document-view.form-view.sync-lock-toast.title'),
      description: t('document-view.form-view.sync-lock-toast.description'),
      closable: true,
    }),
    [isLocked, t],
  )

  useConditionalToast(conditionalToastParams)

  // Staged "changes aren't syncing" toast. Three non-synced states:
  //  - pending:    unsynced + disconnected, warning (editing still open)
  //  - stalled:    unsynced + disconnected for longer, editing locked
  //  - recovering: connected but a commit failed and is being retried, e.g.
  //                flushing the backlog after a reconnect (still locked,
  //                but reassure rather than alarm)
  // One toast id so the states replace each other rather than stack, and
  // it auto-dismisses when the document syncs again.
  const syncToastParams = useMemo(() => {
    const copy = {
      pending: {
        status: 'warning' as const,
        title: t('document-view.form-view.sync-pending.title'),
        description: t('document-view.form-view.sync-pending.description'),
      },
      stalled: {
        status: 'error' as const,
        title: t('document-view.form-view.sync-stalled.title'),
        description: t('document-view.form-view.sync-stalled.description'),
      },
      recovering: {
        status: 'warning' as const,
        title: t('document-view.form-view.sync-recovering.title'),
        description: t('document-view.form-view.sync-recovering.description'),
      },
    }
    // No copy when synced — the toast is disabled, so title/description are
    // never read (useConditionalToast only pushes while `enabled`).
    const active = syncState === 'synced' ? undefined : copy[syncState]
    return {
      id: 'document-sync-state',
      enabled: syncState !== 'synced',
      closable: true,
      ...active,
    }
  }, [syncState, t])

  useConditionalToast(syncToastParams)

  // The pair streams the events of its draft, published and release version documents together,
  // and their patches share paths and keys, so the form only gets the patches of the document it
  // shows. An older revision gets none.
  const displayedId = revisionId ? undefined : value?._id

  useEffect(() => {
    const sub = documentStore.pair
      .documentEvents(documentId, documentType, scopeId)
      .pipe(
        tap((event) => {
          if (event.type !== 'mutation' && event.type !== 'rebase') return
          if (!displayedId || event.document?._id !== displayedId) return
          if (event.type === 'mutation') {
            patchChannel.publish(prepareMutationEvent(event))
          }

          if (event.type === 'rebase') {
            patchChannel.publish(prepareRebaseEvent(event))
          }
        }),
      )
      .subscribe()

    return () => {
      sub.unsubscribe()
    }
  }, [documentId, documentStore, documentType, patchChannel, scopeId, displayedId])

  const hasRev = Boolean(value?._rev)
  const handleInitialValue = useEffectEvent(() => {
    // this is a workaround for an issue that caused the document pushed to withDocument to get
    // stuck at the first initial value.
    // This effect is triggered only when the document goes from not having a revision, to getting one
    // so it will kick in as soon as the document is received from the backend
    patchChannel.publish({
      type: 'mutation',
      patches: [],
      snapshot: value,
    })
  })
  useEffect(() => {
    if (hasRev) {
      handleInitialValue()
    }
    // React to changes in hasRev only
  }, [hasRev])

  const [formRef, setFormRef] = useState<null | HTMLFormElement>(null)
  const [hasFocusedAnyPath, setHasFocusedAnyPath] = useState(false)
  // While the document inventory's Create variant form is open for the pane (see
  // CREATE_VARIANT_PARAM), focus belongs to its Create button, and the form must not take it.
  const createVariantRequested = Boolean(use(PaneRouterContext).params?.[CREATE_VARIANT_PARAM])
  // Once the pane opened for creating a variant, the form keeps away from focus: when the request
  // closes (created or cancelled) focus is in the inventory, and taking it then would pull it out.
  const [creatingVariant, setCreatingVariant] = useState(createVariantRequested)
  if (createVariantRequested && !creatingVariant) setCreatingVariant(true)

  useEffect(() => {
    // Only auto-focus if no path has been focused yet.
    //
    // This is to avoid stealing focus from intent links, and to prevent
    // auto-focusing the first descendant after blurring a path that was focused
    // for any reason (e.g. by this auto-focus mechanism itself, or by
    // navigating to a deep-link).
    if (hasFocusedAnyPath || creatingVariant || !ready || formState?.focusPath.length || !formRef) {
      return undefined
    }
    if (focusFirstDescendant(formRef)) {
      return undefined
    }
    // Nothing focusable yet: the inputs are behind FormBuilder's Suspense boundary while a lazy
    // form component loads. Retry when they land, unless focus has moved anywhere since the form
    // committed: whatever held focus before that (the list item that opened the document) is not
    // a choice the user made while waiting, but any focus after it is.
    const {ownerDocument} = formRef
    let focusMoved = false
    const handleFocusIn = () => {
      focusMoved = true
    }
    ownerDocument.addEventListener('focusin', handleFocusIn, true)
    const observer = new MutationObserver(() => {
      if (focusMoved || focusFirstDescendant(formRef)) {
        observer.disconnect()
        ownerDocument.removeEventListener('focusin', handleFocusIn, true)
      }
    })
    observer.observe(formRef, {childList: true, subtree: true})
    return () => {
      observer.disconnect()
      ownerDocument.removeEventListener('focusin', handleFocusIn, true)
    }
  }, [hasFocusedAnyPath, creatingVariant, formRef, formState?.focusPath.length, ready])

  useEffect(() => {
    if (focusPath.length !== 0) {
      // oxlint-disable-next-line react/set-state-in-effect -- pre-existing violation, to be fixed in a follow-up
      setHasFocusedAnyPath(true)
    }
  }, [focusPath])

  const setRef = useCallback(
    (node: HTMLFormElement | null) => {
      setFormRef(node)
      if (typeof ref === 'function') {
        ref(node)
      } else if (ref) {
        ref.current = node
      }
    },
    [ref],
  )

  const isReadOnly = connectionState === 'reconnecting' || formState?.readOnly || !editState?.ready

  return (
    <FormContainer hidden={hidden}>
      <PresenceOverlay margins={margins}>
        <Box
          as="form"
          onSubmit={preventDefault}
          ref={setRef}
          data-testid="form-view"
          data-read-only={isReadOnly ? 'true' : undefined}
        >
          {isDocumentLoading(editState) ? (
            <Delay ms={300}>
              {/* TODO: replace with loading block */}
              <Flex
                alignItems="center"
                flexDirection="column"
                height="100%"
                justifyContent="center"
              >
                <Spinner
                  style={{
                    color: 'var(--sui-foreground-low)',
                  }}
                />
                <Box marginTop={3}>
                  <Text align="center" muted size={1} as="div" trim={true}>
                    {t('document-view.form-view.loading')}
                  </Text>
                </Box>
              </Flex>
            </Delay>
          ) : formState === null || hidden ? (
            <Box padding={2}>
              <Text as="div" trim={true}>
                {t('document-view.form-view.form-hidden')}
              </Text>
            </Box>
          ) : (
            <>
              <FormRow>
                <FormHeader
                  documentId={documentId}
                  schemaType={formState.schemaType}
                  title={title}
                  onTitleClick={titleField.editable && !isReadOnly ? titleField.focus : undefined}
                />
              </FormRow>
              <FormBuilder
                __internal_fieldActions={fieldActions}
                __internal_patchChannel={patchChannel}
                changed={formState.changed}
                collapsedFieldSets={collapsedFieldSets}
                collapsedPaths={collapsedPaths}
                compareValue={compareValue ?? undefined}
                focused={formState.focused}
                focusPath={formState.focusPath}
                groups={formState.groups}
                id="root"
                members={formState.members}
                onChange={onChange}
                onFieldGroupSelect={onSetActiveFieldGroup}
                onPathBlur={onBlur}
                onPathFocus={onFocus}
                onPathOpen={onPathOpen}
                onSetFieldSetCollapsed={onSetCollapsedFieldSet}
                onSetPathCollapsed={onSetCollapsedPath}
                openPath={openPath}
                perspective={selectedPerspective}
                hasUpstreamVersion={hasUpstreamVersion}
                changedFromBaseVariant={formState.changedFromBaseVariant}
                baseVariantValue={formState.baseVariantValue}
                hasBaseVariant={formState.hasBaseVariant}
                presence={presence}
                readOnly={isReadOnly}
                schemaType={formState.schemaType}
                validation={validation}
                value={
                  // note: the form state doesn't have a typed concept of a "document" value
                  // but these should be compatible
                  formState.value as FormDocumentValue
                }
              />
            </>
          )}
        </Box>
      </PresenceOverlay>
    </FormContainer>
  )
}

function prepareMutationEvent(event: DocumentMutationEvent): PatchMsg {
  const patches = event.mutations.map((mut) => mut.patch).filter(Boolean)

  return {
    type: 'mutation',
    snapshot: event.document,
    patches: fromMutationPatches(event.origin, patches),
  }
}

function prepareRebaseEvent(event: DocumentRebaseEvent): PatchMsg {
  const remotePatches = event.remoteMutations.map((mut) => mut.patch).filter(Boolean)
  const localPatches = event.localMutations.map((mut) => mut.patch).filter(Boolean)

  return {
    type: 'rebase',
    snapshot: event.document,
    patches: fromMutationPatches('remote', remotePatches).concat(
      fromMutationPatches('local', localPatches),
    ),
  }
}
