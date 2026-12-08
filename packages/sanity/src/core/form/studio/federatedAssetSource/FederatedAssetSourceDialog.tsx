import {CloseIcon} from '@sanity/icons/Close'
import {
  type AssetFromSource,
  type AssetSourceComponentProps,
  type AssetSourceUploader,
  type ValidationMarker,
} from '@sanity/types'
import {PortalProvider} from '@sanity/ui'
import {type ReactNode, type Ref, useCallback, useLayoutEffect, useMemo, useState} from 'react'
import {createPortal} from 'react-dom'
import {Box, Flex, Text} from 'ui5'

import {encodeJsonParams} from '../../../../router/utils/jsonParamsEncoding'
import {Button} from '../../../../ui-components/button/Button'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {useColorSchemeValue} from '../../../studio/colorScheme'
import {useWorkspace} from '../../../studio/workspace'
import {useRootPortalElement} from '../assetSourceMediaLibrary/shared/MediaLibraryAssetSource'
import {FullSurfaceAppDialog} from './Dialog'
import {FederatedViewMount} from './FederatedViewMount'
import {
  type FederatedAssetSourceView,
  type FederatedAssetSourceViewProps,
  type FederatedUploadPresentation,
} from './types'

/**
 * Hosts a brokered federated `asset_source` view for every asset-source
 * action. The view was already discovered at config time (see
 * `prepareConfig`).
 *
 * - `select` / `openInSource` (and any other visible action): a full-surface
 *   dialog whose body is the mounted view. The view owns its own footer,
 *   selection state and validation display (see
 *   {@link FederatedAssetSourceViewProps}), so the dialog renders no footer.
 * - `upload`: a headless mount — the Studio input owns progress presentation
 *   through the `uploader` prop the view drives directly. The view can ask
 *   for the full-surface dialog through `onRequestPresentation` (see
 *   {@link FederatedUploadMount}).
 *
 * Host context (color scheme, workspace project/dataset, the per-workspace
 * persistence key and the optional `validateCandidate` callback) is injected
 * here; source-specific extras arrive through `extraViewProps`.
 *
 * Failure handling: when `onUnavailable` is provided the caller renders its
 * own recovery (the built-in Media Library source falls back to the iframe
 * dialog); otherwise the dialog shows an inline error so a broken remote
 * cannot take the field down.
 *
 * @internal
 */
export function FederatedAssetSourceDialog(props: {
  dialogHeaderTitle?: ReactNode
  /** The view mounted. */
  onMounted?: () => void
  /** The view is unavailable (load or mount failed) — recover elsewhere. */
  onUnavailable?: (reason: unknown) => void
  ref?: Ref<HTMLDivElement>
  /** Passed through to the mounted view; the view contract takes the asset-source component props. */
  sourceProps: AssetSourceComponentProps
  view: FederatedAssetSourceView
  /** Host-side validation callback for the view's selection gating. */
  validateCandidate?: (selection: AssetFromSource[]) => Promise<ValidationMarker[]>
  /** Source-specific view props (e.g. the Media Library's libraryId and plugin filters). */
  extraViewProps?: Record<string, unknown>
}): ReactNode {
  const {dialogHeaderTitle, onMounted, onUnavailable, ref, sourceProps, view, validateCandidate} =
    props
  const {extraViewProps} = props
  const {t} = useTranslation()
  const scheme = useColorSchemeValue()
  const workspace = useWorkspace()

  const [failed, setFailed] = useState(false)

  // The same workspace-scoped persistence partition the iframe integration
  // computes, so a picker remembers its location per hosting workspace.
  const pickerPersistenceKey =
    encodeJsonParams({
      projectId: workspace.projectId,
      dataset: workspace.dataset,
      workspaceName: workspace.name,
    }) || undefined

  const viewProps = useMemo<FederatedAssetSourceViewProps>(
    () => ({
      ...sourceProps,
      view: view.interface,
      scheme,
      projectId: workspace.projectId,
      dataset: workspace.dataset,
      pickerPersistenceKey,
      validateCandidate,
      ...extraViewProps,
    }),
    [
      sourceProps,
      view.interface,
      scheme,
      workspace.projectId,
      workspace.dataset,
      pickerPersistenceKey,
      validateCandidate,
      extraViewProps,
    ],
  )

  const handleUnavailable = useCallback(
    (reason: unknown) => {
      if (onUnavailable) {
        onUnavailable(reason)
        return
      }
      setFailed(true)
      // In upload mode there is no visible dialog to surface the failure
      // state: fail the queued files so the host's uploader subscription
      // pushes the error toast and `all-complete` releases the field from
      // its upload state instead of leaving it pending forever.
      if (sourceProps.action === 'upload' && sourceProps.uploader) {
        const error = reason instanceof Error ? reason : new Error(String(reason))
        for (const file of sourceProps.uploader.getFiles()) {
          if (file.status === 'pending' || file.status === 'uploading') {
            sourceProps.uploader.updateFile(file.id, {status: 'error', error})
          }
        }
      }
    },
    [onUnavailable, sourceProps.action, sourceProps.uploader],
  )

  if (sourceProps.action === 'upload') {
    // On failure the queued files have been failed over to the host (see
    // handleUnavailable); don't keep mounting the broken view.
    if (!sourceProps.uploader || failed) return null
    return (
      <FederatedUploadMount
        dialogHeaderTitle={dialogHeaderTitle ?? view.title}
        onMounted={onMounted}
        onUnavailable={handleUnavailable}
        ref={ref}
        uploader={sourceProps.uploader}
        view={view}
        viewProps={viewProps}
      />
    )
  }

  return (
    <FederatedDialogFrame
      onClose={sourceProps.onClose}
      ref={ref}
      title={dialogHeaderTitle ?? view.title}
    >
      {failed ? (
        <Box padding={4}>
          <Text muted size={1} as="div" trim={true}>
            {t('asset-sources.federated.error.unavailable')}
          </Text>
        </Box>
      ) : (
        <FederatedViewMount
          onMounted={onMounted}
          onUnavailable={handleUnavailable}
          view={view}
          viewProps={viewProps}
        />
      )}
    </FederatedDialogFrame>
  )
}

/**
 * The upload mount: the federated equivalent of the hidden iframe
 * `UploadAssetsDialog`, but with no message protocol. The view shares our
 * window, so it drives `uploader` directly and calls `onSelect` itself once
 * its batch is linked (see the ordering note on the view props type).
 *
 * The mount is headless until the view asks for the dialog through
 * `onRequestPresentation`. The view renders into one element that is moved
 * between a hidden slot and the dialog body, so switching never remounts it
 * and the view keeps its upload state.
 */
function FederatedUploadMount(props: {
  dialogHeaderTitle: ReactNode
  onMounted?: () => void
  onUnavailable: (reason: unknown) => void
  ref?: Ref<HTMLDivElement>
  uploader: AssetSourceUploader
  view: FederatedAssetSourceView
  viewProps: FederatedAssetSourceViewProps
}): ReactNode {
  const {dialogHeaderTitle, onMounted, onUnavailable, ref, uploader, view, viewProps} = props

  const [presentation, setPresentation] = useState<FederatedUploadPresentation>('headless')
  const [viewHost] = useState(() => {
    const element = document.createElement('div')
    element.style.position = 'absolute'
    element.style.inset = '0'
    element.style.display = 'flex'
    return element
  })
  const [headlessSlot, setHeadlessSlot] = useState<HTMLDivElement | null>(null)
  const [dialogSlot, setDialogSlot] = useState<HTMLDivElement | null>(null)

  const slot = presentation === 'dialog' ? dialogSlot : headlessSlot
  useLayoutEffect(() => {
    if (slot && viewHost.parentElement !== slot) slot.appendChild(viewHost)
  }, [slot, viewHost])

  const uploadViewProps = useMemo<FederatedAssetSourceViewProps>(
    () => ({...viewProps, onRequestPresentation: setPresentation}),
    [viewProps],
  )

  // Files still `pending` are the ones the view holds back for input; closing
  // the dialog gives them up. Files already uploading carry on headless.
  const handleClose = useCallback(() => {
    for (const file of uploader.getFiles()) {
      if (file.status === 'pending') uploader.abort(file)
    }
    setPresentation('headless')
  }, [uploader])

  return (
    <>
      <div hidden ref={setHeadlessSlot} />
      {presentation === 'dialog' && (
        <FederatedDialogFrame onClose={handleClose} ref={ref} title={dialogHeaderTitle}>
          <div ref={setDialogSlot} style={{position: 'absolute', inset: 0}} />
        </FederatedDialogFrame>
      )}
      {createPortal(
        <FederatedViewMount
          onMounted={onMounted}
          onUnavailable={onUnavailable}
          view={view}
          viewProps={uploadViewProps}
        />,
        viewHost,
      )}
    </>
  )
}

function FederatedDialogFrame(props: {
  children: ReactNode
  onClose: () => void
  ref?: Ref<HTMLDivElement>
  title: ReactNode
}): ReactNode {
  const {children, onClose, ref, title} = props
  const {t} = useTranslation()
  // Body-level portal target so the dialog escapes the document pane's own
  // portal (which, with the pane's absolute DialogProvider, would confine
  // this full-surface dialog to the pane) — same treatment as the Media
  // Library and iframe asset sources.
  const portalElement = useRootPortalElement()

  return (
    <PortalProvider element={portalElement}>
      <FullSurfaceAppDialog
        // Escape is the view's (see FederatedAssetSourceViewProps). Given
        // `onClose`, the Sanity UI dialog would close on every Escape inside it,
        // so the dialog renders its own header and close button instead.
        id={DIALOG_ID}
        onClickOutside={onClose}
        open
        ref={ref ?? null}
        data-testid="federated-asset-source-dialog"
        // Fills the studio surface (see FullSurfaceAppDialog); the width prop
        // only serves as a fallback cap should the styled override ever stop
        // matching the Dialog's DOM.
        width={5}
      >
        <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column'}}>
          <Flex alignItems="flex-start" padding={3}>
            <Box flexGrow={1} padding={2}>
              <Text id={`${DIALOG_ID}_label`} size={1} weight="semibold">
                {title}
              </Text>
            </Box>
            <Box flexShrink={0}>
              <Button
                aria-label={t('asset-sources.federated.dialog.close-label')}
                icon={CloseIcon}
                mode="bleed"
                onClick={onClose}
                tooltipProps={null}
              />
            </Box>
          </Flex>
          <Box
            style={{
              position: 'relative',
              flex: 1,
              minHeight: 0,
              borderTop: '1px solid',
              borderColor: 'var(--card-border-color)',
              overflow: 'hidden',
              display: 'flex',
            }}
          >
            {children}
          </Box>
        </div>
      </FullSurfaceAppDialog>
    </PortalProvider>
  )
}

const DIALOG_ID = 'federated-asset-source-dialog'
