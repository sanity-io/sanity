import {HStack} from '@astryxdesign/core/HStack'
import {VStack} from '@astryxdesign/core/VStack'
import {UploadIcon} from '@sanity/icons/Upload'
import {type AssetSource, type SchemaType} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import get from 'lodash-es/get.js'
import {memo, type ReactNode, type Ref, useCallback, useMemo, useState} from 'react'

import {Button} from '../../../../../ui-components/button/Button'
import {useElementSize} from '../../../../astryx'
import {useClient} from '../../../../hooks/useClient'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {useWorkspace} from '../../../../studio/workspace'
import {DEFAULT_STUDIO_CLIENT_OPTIONS} from '../../../../studioClient'
import {
  createDatasetFileAssetSource,
  createDatasetImageAssetSource,
} from '../../../studio/assetSourceDataset'
import {type FileLike} from '../../../studio/uploads/types'
import {getAssetSourcesWithUpload, isComponentModeAssetSource} from './assetSourceUtils'
import {FileInputButton} from './FileInputButton/FileInputButton'
import {PlaceholderText} from './PlaceholderText'
import {UploadDropDownMenu} from './UploadDropDownMenu'

const styles = stylex.create({
  placeholder: {
    display: 'flex',
    flexBasis: '0%',
    flexGrow: 1,
  },
})

function Root(props: {children: ReactNode; collapsed: boolean; ref: Ref<HTMLElement>}) {
  const {children, collapsed, ref} = props

  // In a narrow container the placeholder and the buttons stack
  return collapsed ? (
    <VStack gap={5} justify="between" paddingBlock={1} ref={ref}>
      {children}
    </VStack>
  ) : (
    <HStack align="center" gap={5} justify="between" ref={ref}>
      {children}
    </HStack>
  )
}

interface UploadPlaceholderProps {
  assetSources: AssetSource[]
  browse?: ReactNode
  directUploads?: boolean
  hoveringFiles?: FileLike[]
  onUpload?: (assetSource: AssetSource, files: File[]) => void
  /**
   * Called when an asset source with `uploadMode: 'component'` is selected.
   * The source should be rendered directly to handle file selection and upload internally.
   */
  onOpenSourceForUpload?: (assetSource: AssetSource) => void
  readOnly?: boolean
  schemaType: SchemaType
  type: string
}

function UploadPlaceholderComponent(props: UploadPlaceholderProps) {
  const {
    assetSources,
    browse,
    directUploads,
    hoveringFiles,
    onOpenSourceForUpload,
    onUpload,
    readOnly,
    schemaType,
    type,
  } = props

  const [rootElement, setRootElement] = useState<HTMLElement | null>(null)
  const rect = useElementSize(rootElement)

  // Adjust the layout in narrow containers
  const collapsed = rect?.border && rect.border.width < 440
  const {t} = useTranslation()
  const client = useClient(DEFAULT_STUDIO_CLIENT_OPTIONS)
  const workspace = useWorkspace()
  const disableNew = schemaType.options?.disableNew === true

  const assetSourcesWithUpload = useMemo(() => {
    const result = getAssetSourcesWithUpload(assetSources)
    // If no asset sources are available, we create a default one to upload to the dataset
    if (result.length === 0) {
      const options = {
        client,
        title: workspace.title || workspace.name,
      }
      const isFileType = type === 'file'
      result.push(
        isFileType ? createDatasetFileAssetSource(options) : createDatasetImageAssetSource(options),
      )
    }
    return result
  }, [assetSources, client, workspace, type])

  const handleSelectFiles = useCallback(
    (assetSource: AssetSource, files: File[]) => {
      if (onUpload) {
        onUpload(assetSource, files)
      }
    },
    [onUpload],
  )

  const accept = get(
    schemaType,
    'options.accept',
    schemaType.name === 'sanity.video' ? 'video/*' : '',
  )

  const uploadButton = useMemo(() => {
    if (disableNew) {
      return null
    }

    switch (assetSourcesWithUpload.length) {
      case 0:
        return null
      case 1: {
        const singleSource = assetSourcesWithUpload[0]
        // For component mode, render a button that opens the source directly
        if (isComponentModeAssetSource(singleSource)) {
          return (
            <Button
              data-testid={`file-input-upload-button-${singleSource.name}`}
              disabled={readOnly || directUploads === false}
              icon={UploadIcon}
              mode="bleed"
              onClick={() => {
                if (onOpenSourceForUpload) {
                  onOpenSourceForUpload(singleSource)
                }
              }}
              text={t('input.files.common.upload-placeholder.file-input-button.text')}
            />
          )
        }
        // For picker mode, use the file input button
        return (
          <FileInputButton
            accept={accept}
            data-testid={`file-input-upload-button-${singleSource.name}`}
            disabled={readOnly || directUploads === false}
            icon={UploadIcon}
            mode="bleed"
            onSelect={(files) => {
              if (onUpload) {
                onUpload(singleSource, files)
              }
            }}
            text={t('input.files.common.upload-placeholder.file-input-button.text')}
          />
        )
      }
      default:
        return (
          <UploadDropDownMenu
            accept={accept}
            assetSources={assetSourcesWithUpload}
            directUploads={directUploads}
            onSelectFiles={handleSelectFiles}
            onOpenSourceForUpload={onOpenSourceForUpload}
            readOnly={readOnly}
          />
        )
    }
  }, [
    accept,
    assetSourcesWithUpload,
    directUploads,
    disableNew,
    handleSelectFiles,
    onOpenSourceForUpload,
    onUpload,
    readOnly,
    t,
  ])

  if (disableNew) {
    return browse ? (
      <HStack align="center" justify="end" ref={setRootElement}>
        {browse}
      </HStack>
    ) : null
  }

  return assetSourcesWithUpload.length === 0 ? null : (
    <Root collapsed={Boolean(collapsed)} ref={setRootElement}>
      <div {...stylex.props(styles.placeholder)}>
        <PlaceholderText
          directUploads={directUploads}
          hoveringFiles={hoveringFiles}
          readOnly={readOnly}
          type={type}
        />
      </div>

      <HStack align="center" gap={1} justify="center" wrap="wrap">
        {uploadButton}
        {browse}
      </HStack>
    </Root>
  )
}

export const UploadPlaceholder = memo(UploadPlaceholderComponent)
