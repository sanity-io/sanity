import {type AssetSourceComponentProps} from '@sanity/types'
import {memo, useCallback, useEffect, useMemo, type RefAttributes} from 'react'

import {encodeJsonParams} from '../../../../../router/utils/jsonParamsEncoding'
import {useClient} from '../../../../hooks/useClient'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {StudioRootPortal} from '../../../../studio/GlobalStyle'
import {useWorkspace} from '../../../../studio/workspace'
import {type MediaLibraryAssetSourceIframeResolution} from '../__telemetry__/mediaLibraryAssetSource.telemetry'
import {DEFAULT_API_VERSION} from '../constants'
import {useReportAssetSourceResolved} from '../hooks/useReportAssetSourceResolved'
import {MediaLibraryProvider} from './MediaLibraryProvider'
import {OpenInSourceDialog} from './OpenInSourceDialog'
import {SelectAssetsDialog} from './SelectAssetsDialog'
import {UploadAssetsDialog} from './UploadAssetDialog'

function MediaLibraryAssetSourceComponent(
  props: AssetSourceComponentProps & {
    libraryId: string | null
    /**
     * Why the iframe is used, as decided when the Studio resolved its asset
     * sources. Reported when the source opens. Absent for the fallback
     * inside the federated source, which reports the outcome itself.
     */
    resolution?: MediaLibraryAssetSourceIframeResolution
  } & RefAttributes<HTMLDivElement>,
) {
  const {
    ref,
    accept, // TODO: make the plugin respect this filter?
    action = 'select',
    assetSource,
    assetToOpen,
    assetType = 'image',
    dialogHeaderTitle,
    libraryId: libraryIdProp,
    onChangeAction,
    onClose,
    onSelect,
    resolution,
    selectedAssets, // TODO: allow for pre-selected assets?
    schemaType,
    uploader,
  } = props

  const reportResolved = useReportAssetSourceResolved(action)
  useEffect(() => {
    if (resolution) reportResolved({...resolution, durationMs: null})
  }, [reportResolved, resolution])

  const {t} = useTranslation()
  const client = useClient({apiVersion: DEFAULT_API_VERSION})
  const projectId = client.config().projectId
  const workspace = useWorkspace()
  const pickerPersistenceKey = useMemo(
    () =>
      encodeJsonParams({
        projectId: workspace.projectId,
        dataset: workspace.dataset,
        workspaceName: workspace.name,
      }) || undefined,
    [workspace.projectId, workspace.dataset, workspace.name],
  )
  const handleSelectNewAsset = useCallback(() => {
    if (onChangeAction) {
      onChangeAction('select')
    }
  }, [onChangeAction])

  if (!projectId) {
    throw new Error('No projectId found')
  }

  const selectAssetType = assetType === 'sanity.video' ? 'video' : assetType

  return (
    <MediaLibraryProvider projectId={projectId} libraryId={libraryIdProp}>
      <UploadAssetsDialog
        open={action === 'upload'}
        onClose={onClose}
        onSelect={onSelect}
        schemaType={schemaType}
        uploader={uploader}
      />
      <StudioRootPortal>
        <SelectAssetsDialog
          pickerPersistenceKey={pickerPersistenceKey}
          dialogHeaderTitle={
            dialogHeaderTitle ||
            t('asset-sources.media-library.select-dialog.title', {
              context: selectAssetType,
              targetTitle: schemaType?.title,
            })
          }
          open={action === 'select'}
          ref={ref ?? null}
          onClose={onClose}
          onSelect={onSelect}
          selection={[]}
          schemaType={schemaType}
          selectAssetType={selectAssetType}
        />
        {action === 'openInSource' && assetToOpen && (
          <OpenInSourceDialog
            pickerPersistenceKey={pickerPersistenceKey}
            asset={assetToOpen}
            dialogHeaderTitle={t('asset-sources.media-library.open-in-source-dialog.title')}
            selectNewAssetButtonLabel={
              schemaType?.title
                ? t('asset-sources.media-library.open-in-source-dialog.button.select-new-asset', {
                    targetTitle: schemaType.title,
                  })
                : t(
                    'asset-sources.media-library.open-in-source-dialog.button.select-new-asset-fallback',
                  )
            }
            onClose={onClose}
            onSelectNewAsset={handleSelectNewAsset}
          />
        )}
      </StudioRootPortal>
    </MediaLibraryProvider>
  )
}

export const MediaLibraryAssetSource = memo(MediaLibraryAssetSourceComponent)
