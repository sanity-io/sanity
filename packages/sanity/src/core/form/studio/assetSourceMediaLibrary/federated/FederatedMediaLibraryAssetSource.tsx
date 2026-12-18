import {type PluginFilter} from '@sanity/media-library-types/plugin'
import {type AssetSourceComponentProps} from '@sanity/types'
import {type ReactNode, type RefAttributes, useMemo, useState} from 'react'

import {useClient} from '../../../../hooks/useClient'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {FederatedAssetSourceDialog} from '../../federatedAssetSource/FederatedAssetSourceDialog'
import {
  type FederatedAssetSourceView,
  type FederatedAssetSourceViewProps,
} from '../../federatedAssetSource/types'
import {DEFAULT_API_VERSION} from '../constants'
import {useMediaLibraryIds} from '../hooks/useMediaLibraryIds'
import {useReportAssetSourceResolved} from '../hooks/useReportAssetSourceResolved'
import {useValidateAssetCandidate} from '../hooks/useValidateAssetCandidate'
import {MediaLibraryAssetSource} from '../shared/MediaLibraryAssetSource'
import {MediaLibraryProvider} from '../shared/MediaLibraryProvider'

/**
 * The Media Library extension of the federated view contract: the extra host
 * context the Media Library view needs beyond the source-agnostic base props.
 * Passed through the generic dialog's `extraViewProps`.
 *
 * @internal
 */
export interface MediaLibraryFederatedViewProps extends FederatedAssetSourceViewProps {
  /** The Media Library the picker should browse. */
  libraryId?: string | null
  /** Read-only GROQ filters from the schema (`options.mediaLibrary.filters`). */
  pluginFilters?: PluginFilter[]
}

/**
 * The built-in Media Library asset source, fully federated: every action —
 * select, upload, open-in-source — mounts the Media Library's brokered
 * `asset_source` view through the generic `FederatedAssetSourceDialog`. The
 * view owns the dialog body, footer, selection validation display and the
 * asset linking; Studio contributes the ML-specific host context (library id,
 * plugin filters, the `validateCandidate` implementation) and the dialog
 * titles. When loading or mounting the view fails, the source falls back to
 * the iframe `MediaLibraryAssetSource` for all actions — never a dead field.
 *
 * @internal
 */
export function FederatedMediaLibraryAssetSource(
  props: AssetSourceComponentProps & {
    libraryId: string | null
    view: FederatedAssetSourceView
  } & RefAttributes<HTMLDivElement>,
): ReactNode {
  const {libraryId, view, ...sourceProps} = props
  const client = useClient({apiVersion: DEFAULT_API_VERSION})
  const projectId = client.config().projectId
  const [unavailable, setUnavailable] = useState(false)
  const [openedAt] = useState(() => performance.now())
  const reportResolved = useReportAssetSourceResolved(sourceProps.action ?? 'select')

  const handleMounted = () => {
    reportResolved({
      outcome: 'federated',
      reason: null,
      durationMs: Math.round(performance.now() - openedAt),
    })
  }

  // The React Compiler memoizes this; identity is stable across renders.
  const handleUnavailable = (reason: unknown) => {
    reportResolved({
      outcome: 'iframe_fallback',
      reason: 'load_failed',
      durationMs: Math.round(performance.now() - openedAt),
    })
    // The dying view may have left upload files mid-flight (`uploading`) or
    // individually failed (`error`) — its writer is gone, so nothing else
    // will ever move them, and the iframe fallback dialog only issues its
    // `uploadRequest` when every queued file is still `pending`. Rewind those
    // files so the fallback resumes the whole batch; the Media Library
    // deduplicates any bytes that already landed (`alreadyExists`), and the
    // uploader emits per-file `error` toasts only at `all-complete`, so the
    // rewind is invisible to the user. Aborted files are left alone: an
    // abort in this flow cancels the whole batch, which empties the file
    // list via `all-complete` before this handler can run.
    if (sourceProps.action === 'upload' && sourceProps.uploader) {
      const files = sourceProps.uploader.getFiles()
      // A `complete`/`alreadyExists` file is already linked into the document.
      // Today's view flushes those statuses in one synchronous batch that ends
      // in `all-complete` (which empties this list), so they can't be seen
      // here — but the picker-mode contract only pins the ordering of the
      // *last* terminal status, and views ship live while Studios pin their
      // `sanity` version. Should a future view flush per file, resuming such a
      // mixed batch through the iframe would link the finished files a second
      // time; instead fail the unfinished files, like the generic
      // `FederatedAssetSourceDialog` fallback does, so `all-complete` releases
      // the field and the error toast invites a retry.
      const partiallyLinked = files.some(
        (file) => file.status === 'complete' || file.status === 'alreadyExists',
      )
      const error = reason instanceof Error ? reason : new Error(String(reason))
      for (const file of files) {
        if (partiallyLinked) {
          if (file.status === 'pending' || file.status === 'uploading') {
            sourceProps.uploader.updateFile(file.id, {status: 'error', error})
          }
        } else if (file.status === 'uploading' || file.status === 'error') {
          sourceProps.uploader.updateFile(file.id, {status: 'pending', progress: 0})
        }
      }
    }
    setUnavailable(true)
  }

  if (unavailable) {
    return <MediaLibraryAssetSource {...sourceProps} libraryId={libraryId} />
  }

  if (!projectId) {
    throw new Error('No projectId found')
  }

  return (
    <MediaLibraryProvider projectId={projectId} libraryId={libraryId}>
      {/* The body-level portal escape lives in FederatedAssetSourceDialog,
          shared with third-party brokered views. */}
      <FederatedMediaLibraryDialog
        onMounted={handleMounted}
        onUnavailable={handleUnavailable}
        sourceProps={sourceProps}
        view={view}
      />
    </MediaLibraryProvider>
  )
}

/**
 * Inner half of the federated Media Library source, rendered inside
 * `MediaLibraryProvider` so the ML hooks (library ids, candidate validation)
 * have their context. Computes the ML view extras and the per-action dialog
 * title.
 */
function FederatedMediaLibraryDialog(props: {
  onMounted: () => void
  onUnavailable: (reason: unknown) => void
  sourceProps: AssetSourceComponentProps & RefAttributes<HTMLDivElement>
  view: FederatedAssetSourceView
}): ReactNode {
  const {onMounted, onUnavailable, sourceProps, view} = props
  const {t} = useTranslation()
  const mediaLibraryIds = useMediaLibraryIds()

  const {
    action = 'select',
    assetToOpen,
    assetType = 'image',
    dialogHeaderTitle,
    ref,
    schemaType,
  } = sourceProps

  const validateCandidate = useValidateAssetCandidate({schemaType})

  // No already-exists toast subscription here: `onSelect` resets the asset
  // source, unmounting this component before the view flushes the terminal
  // statuses, so a subscription here never sees the `all-complete` event.
  // The warning toasts are pushed by `useAssetSourceUploader` in the input,
  // which outlives the teardown.

  // Read-only GROQ filters from the schema, same source as the iframe payload.
  const pluginFilters = useMemo<PluginFilter[]>(
    () =>
      (schemaType?.options?.mediaLibrary?.filters || []).map((filter) => ({
        type: 'groq' as const,
        name: filter.name,
        query: filter.query,
      })),
    [schemaType?.options?.mediaLibrary?.filters],
  )

  const extraViewProps = useMemo<Record<string, unknown>>(
    () =>
      ({
        libraryId: mediaLibraryIds?.libraryId ?? null,
        pluginFilters,
      }) satisfies Partial<MediaLibraryFederatedViewProps>,
    [mediaLibraryIds?.libraryId, pluginFilters],
  )

  // A source asset id is required for the view to open the asset page
  // (same guard as the iframe OpenInSourceDialog).
  if (action === 'openInSource' && !assetToOpen?.source?.id) {
    console.warn('Cannot open asset in source: missing asset source id', {asset: assetToOpen})
    return null
  }

  // Mirrors the header and asset-type mapping of the iframe dialogs.
  const selectAssetType = assetType === 'sanity.video' ? 'video' : assetType
  let title: ReactNode
  if (action === 'openInSource') {
    title = t('asset-sources.media-library.open-in-source-dialog.title')
  } else if (action === 'upload') {
    title = t('asset-sources.media-library.upload-dialog.title')
  } else {
    title =
      dialogHeaderTitle ||
      t('asset-sources.media-library.select-dialog.title', {
        context: selectAssetType,
        targetTitle: schemaType?.title,
      })
  }

  return (
    <FederatedAssetSourceDialog
      dialogHeaderTitle={title}
      extraViewProps={extraViewProps}
      onMounted={onMounted}
      onUnavailable={onUnavailable}
      ref={ref}
      sourceProps={sourceProps}
      validateCandidate={validateCandidate}
      view={view}
    />
  )
}
