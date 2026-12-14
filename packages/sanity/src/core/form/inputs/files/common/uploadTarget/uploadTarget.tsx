import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {type AssetSource, type SchemaType} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import uniqBy from 'lodash-es/uniqBy.js'
import {
  type ComponentType,
  type ReactNode,
  type RefAttributes,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'

import {type StudioCardTone, useStudioToast} from '../../../../../astryx'
import {type FIXME} from '../../../../../FIXME'
import {useClient} from '../../../../../hooks/useClient'
import {useTranslation} from '../../../../../i18n/hooks/useTranslation'
import {useWorkspace} from '../../../../../studio/workspace'
import {DEFAULT_STUDIO_CLIENT_OPTIONS} from '../../../../../studioClient'
import {_isType} from '../../../../../util/schemaUtils'
import {
  createDatasetFileAssetSource,
  createDatasetImageAssetSource,
} from '../../../../studio/assetSourceDataset'
import {
  findMatchingSchemaType,
  matchesSchemaTypeAccept,
} from '../../../../studio/uploads/matchSchemaTypeAccept'
import {resolveUploadAssetSources} from '../../../../studio/uploads/resolveUploadAssetSources'
import {type UploadEvent} from '../../../../types/event'
import {type InputOnSelectFileFunctionProps} from '../../../../types/inputProps'
import {useFormBuilder} from '../../../../useFormBuilder'
import {getAssetSourcesWithUpload, isComponentModeAssetSource} from '../assetSourceUtils'
import {DropMessage} from '../DropMessage'
import {type FileInfo, fileTarget} from '../fileTarget/fileTarget'
import {UploadDestinationPicker} from '../UploadDestinationPicker'
import {Overlay} from './styles'

const styles = stylex.create({
  root: {
    position: 'relative',
  },
})

type FileEntry = {
  file: File
  schemaType: SchemaType | null
  assetSource: AssetSource | null
}

const EMPTY_FILE_INFOS: FileInfo[] = []

export interface UploadTargetProps {
  types: SchemaType[]
  isReadOnly?: boolean
  onUpload?: (event: UploadEvent) => void
  onSelectFile?: (props: InputOnSelectFileFunctionProps) => void
  /**
   * Called when an asset source with `uploadMode: 'component'` is selected (e.g. via drag-and-drop).
   * Opens the asset source component for the user to select/upload files there.
   */
  onOpenSourceForUpload?: (assetSource: AssetSource) => void
  onSetHoveringFiles?: (files: FileInfo[]) => void
  pasteTarget?: HTMLElement
  /**
   * When provided, use these asset sources instead of resolving from formBuilder.
   * Useful when the parent already has a filtered list (e.g. VideoInput with Media Library only).
   */
  assetSources?: AssetSource[]
  tone?: StudioCardTone
  children?: ReactNode
}

export function uploadTarget<Props>(
  Component: ComponentType<Props>,
): (props: UploadTargetProps & Props & RefAttributes<HTMLElement>) => ReactNode {
  const FileTarget = fileTarget<FIXME>(Component)

  return function UploadTarget(props: UploadTargetProps & Props & RefAttributes<HTMLElement>) {
    const {
      ref: forwardedRef,
      children,
      isReadOnly,
      onOpenSourceForUpload,
      onSelectFile,
      onSetHoveringFiles,
      // Uploads go through `onSelectFile`. The array inputs still pass their `onUpload` along, and
      // it must not reach the card's DOM element.
      onUpload: _onUpload,
      assetSources: assetSourcesProp,
      types,
      tone: toneFromProps,
      pasteTarget,
      ...rest
    } = props
    const {push: pushToast} = useStudioToast()
    const {t} = useTranslation()
    const client = useClient(DEFAULT_STUDIO_CLIENT_OPTIONS)
    const workspace = useWorkspace()

    const formBuilder = useFormBuilder()

    // Check if all image/file/video types in the types array have disableNew: true
    // This centralizes the disableUpload logic so parent components don't need to compute it
    const disableUpload = useMemo(() => {
      const assetTypes = types.filter(
        (type) => _isType(type, 'image') || _isType(type, 'file') || _isType(type, 'sanity.video'),
      )
      // Only disable upload if there are asset types AND all of them have disableNew
      return assetTypes.length > 0 && assetTypes.every((type) => type.options?.disableNew === true)
    }, [types])

    // Create default asset sources with Uploaders for drag-and-drop fallback
    // This mirrors the behavior in UploadPlaceholder.tsx
    const defaultImageAssetSource = useMemo(
      () => createDatasetImageAssetSource({client, title: workspace.title || workspace.name}),
      [client, workspace],
    )
    const defaultFileAssetSource = useMemo(
      () => createDatasetFileAssetSource({client, title: workspace.title || workspace.name}),
      [client, workspace],
    )

    const [filesToUpload, setFilesToUpload] = useState<File[]>([])
    const [showAssetSourceDestinationPicker, setShowAssetSourceDestinationPicker] = useState(false)

    const assetSourceDestinationName = useRef<string | null>(null)

    const alertRejectedFiles = useCallback(
      (rejected: FileEntry[]) => {
        pushToast({
          closable: true,
          status: 'warning',
          title: t('inputs.array.error.cannot-upload-unable-to-convert', {
            count: rejected.length,
          }),
          description: rejected.map((task, i) => (
            // oxlint-disable-next-line no-array-index-key
            <HStack key={i} gap={2} padding={2}>
              <div>
                <Text as="div" color="inherit" hasCapsize type="label">
                  {task.file.name}
                </Text>
              </div>
              <div>
                <Text as="div" color="inherit" hasCapsize type="supporting">
                  ({task.file.type})
                </Text>
              </div>
            </HStack>
          )),
        })
      },
      [pushToast, t],
    )

    // This is called after the user has dropped or pasted files and selected an asset source destination (if applicable)
    const handleUploadFiles = useCallback(
      (files: File[]) => {
        const filesAndAssetSources = getFilesAndAssetSources({
          files,
          types,
          assetSourceDestinationName: assetSourceDestinationName.current,
          formBuilder,
          defaultImageAssetSource,
          defaultFileAssetSource,
          assetSources: assetSourcesProp,
        })

        const ready = filesAndAssetSources.filter((entry) => entry.assetSource !== null)
        const rejected = filesAndAssetSources.filter((entry) => entry.assetSource === null)

        if (rejected.length > 0) {
          alertRejectedFiles(rejected)
        }
        const firstReady = ready[0]
        if (
          firstReady?.assetSource &&
          isComponentModeAssetSource(firstReady.assetSource) &&
          onOpenSourceForUpload
        ) {
          onOpenSourceForUpload(firstReady.assetSource)
          return
        }
        if (onSelectFile) {
          ready.forEach((entry) => {
            onSelectFile({
              assetSource: entry.assetSource!,
              schemaType: entry.schemaType!,
              file: entry.file,
            })
          })
        }
      },
      [
        alertRejectedFiles,
        assetSourcesProp,
        defaultFileAssetSource,
        defaultImageAssetSource,
        formBuilder,
        onOpenSourceForUpload,
        onSelectFile,
        types,
      ],
    )

    const uploadsAvailable = !isReadOnly && !disableUpload
    // `fileTarget` extracts dropped and pasted files asynchronously (a directory drop walks its
    // tree) and then calls the `onFiles` it captured at drop time, so the check below reads the
    // availability at that moment through a ref rather than the value captured in the closure.
    const uploadsAvailableRef = useRef(uploadsAvailable)
    useLayoutEffect(() => {
      uploadsAvailableRef.current = uploadsAvailable
    }, [uploadsAvailable])

    // This is called when files are dropped or pasted onto the upload target. It may show the asset source destination picker if needed.
    const handleFiles = useCallback(
      (files: File[]) => {
        if (!uploadsAvailableRef.current || types.length === 0) {
          return
        }
        const filesAndAssetSources = getFilesAndAssetSources({
          files,
          types,
          assetSourceDestinationName: assetSourceDestinationName.current,
          formBuilder,
          defaultImageAssetSource,
          defaultFileAssetSource,
          assetSources: assetSourcesProp,
        })
        const ready = filesAndAssetSources.filter((entry) => entry.assetSource !== null)
        if (ready.length === 0) {
          // Only show warning if there were actual files that couldn't be uploaded
          // (avoid showing warning when pasting plain text which results in empty files array)
          if (filesAndAssetSources.length > 0) {
            alertRejectedFiles(filesAndAssetSources)
          }
          return
        }
        const uploadAssetSources = assetSourcesProp
          ? getAssetSourcesWithUpload(assetSourcesProp)
          : types.flatMap((type) => resolveUploadAssetSources?.(type, formBuilder) ?? [])
        const uniqueAssetSources = uniqBy(uploadAssetSources, 'name')
        if (uniqueAssetSources.length > 1 && assetSourceDestinationName.current === null) {
          setShowAssetSourceDestinationPicker(true)
          setFilesToUpload(files)
          return
        }
        setShowAssetSourceDestinationPicker(false)
        setFilesToUpload([])
        handleUploadFiles(ready.map((entry) => entry.file))
      },
      [
        alertRejectedFiles,
        defaultFileAssetSource,
        defaultImageAssetSource,
        formBuilder,
        handleUploadFiles,
        assetSourcesProp,
        types,
      ],
    )

    const [hoveringFiles, setHoveringFiles] = useState<FileInfo[]>(EMPTY_FILE_INFOS)
    // A drop in progress when uploads become unavailable (the form turns read-only mid-drag, or
    // while the destination picker is open) must not keep the hover tone, the drop overlay or
    // the picker alive, nor upload later: that state is reset on the transition.
    const [stateUploadsAvailable, setStateUploadsAvailable] = useState(uploadsAvailable)
    if (stateUploadsAvailable !== uploadsAvailable) {
      setStateUploadsAvailable(uploadsAvailable)
      setHoveringFiles(EMPTY_FILE_INFOS)
      if (!uploadsAvailable) {
        setShowAssetSourceDestinationPicker(false)
        setFilesToUpload([])
      }
    }
    useEffect(() => {
      if (!uploadsAvailable) {
        onSetHoveringFiles?.(EMPTY_FILE_INFOS)
      }
    }, [onSetHoveringFiles, uploadsAvailable])

    const isFileAccepted = useCallback(
      (file: FileInfo) => {
        // When assetSourcesProp is provided, use schema-accept validation directly
        // (resolveUploadAssetSources uses formBuilder's sources which may differ)
        if (assetSourcesProp && assetSourcesProp.length > 0 && file.kind === 'file') {
          return findMatchingSchemaType(file, types) !== null
        }
        return types.some((type) => resolveUploadAssetSources(type, formBuilder, file).length > 0)
      },
      [assetSourcesProp, formBuilder, types],
    )

    const handleFilesOver = useCallback(
      (files: FileInfo[]) => {
        if (!uploadsAvailable) {
          return
        }
        setHoveringFiles(files)

        if (onSetHoveringFiles) {
          onSetHoveringFiles(files)
        }
      },
      [onSetHoveringFiles, uploadsAvailable],
    )

    // Leaving or dropping clears the hover state even when uploads are unavailable, so a drag
    // that started before the form turned read-only cannot leave stale hover state behind.
    const handleFilesOut = useCallback(() => {
      setHoveringFiles(EMPTY_FILE_INFOS)
      if (onSetHoveringFiles) {
        onSetHoveringFiles(EMPTY_FILE_INFOS)
      }
      setFilesToUpload((files) => (files.length === 0 ? files : []))
    }, [onSetHoveringFiles])

    // Derived on every render rather than stored in state: `isReadOnly` changes after mount (the
    // form is read-only until the document pair is ready and while reconnecting), and a tone
    // captured once at mount would keep the read-only look after the form becomes editable.
    const tone: StudioCardTone =
      toneFromProps ??
      getHoverTone(hoveringFiles, isFileAccepted) ??
      (isReadOnly ? 'transparent' : 'default')

    const allAssetSourcesWithUpload = assetSourcesProp
      ? getAssetSourcesWithUpload(assetSourcesProp)
      : types.flatMap((type) => resolveUploadAssetSources?.(type, formBuilder) ?? [])
    // Asset sources may be returned for multiple types (file, image), we need to deduplicate them in order to show a unique list
    const assetSourcesWithUploadByName = uniqBy(allAssetSourcesWithUpload, 'name')

    const handleSetAssetSourceDestination = useCallback(
      (assetSource: AssetSource | null) => {
        setShowAssetSourceDestinationPicker(false)
        if (!assetSource) {
          setFilesToUpload([])
          assetSourceDestinationName.current = null
          return
        }
        if (isComponentModeAssetSource(assetSource) && onOpenSourceForUpload) {
          onOpenSourceForUpload(assetSource)
          setFilesToUpload([])
          assetSourceDestinationName.current = null
          return
        }
        assetSourceDestinationName.current = assetSource.name
        if (filesToUpload.length > 0) {
          handleUploadFiles(filesToUpload)
        }
        setFilesToUpload([])
        assetSourceDestinationName.current = null
      },
      [filesToUpload, handleUploadFiles, onOpenSourceForUpload],
    )

    const handleUploadDestinationPickerClose = useCallback(() => {
      handleFilesOver([])
      setFilesToUpload([])
      setShowAssetSourceDestinationPicker(false)
      assetSourceDestinationName.current = null
    }, [handleFilesOver])

    const uploadDestinationPickerText = t(
      'inputs.files.common.placeholder.select-asset-source-upload-destination',
      {
        context: types.length > 1 ? 'array' : types[0].name,
      },
    )

    return (
      <div {...stylex.props(styles.root)}>
        {showAssetSourceDestinationPicker && (
          <UploadDestinationPicker
            assetSources={assetSourcesWithUploadByName}
            onSelectAssetSource={handleSetAssetSourceDestination}
            onClose={handleUploadDestinationPickerClose}
            text={uploadDestinationPickerText}
          />
        )}
        <FileTarget
          {...rest}
          tone={tone}
          ref={forwardedRef}
          onFiles={handleFiles}
          onFilesOver={uploadsAvailable ? handleFilesOver : undefined}
          onFilesOut={handleFilesOut}
          pasteTarget={pasteTarget}
        >
          {hoveringFiles.length > 0 && (
            <Overlay zOffset={10}>
              <DropMessage hoveringFiles={hoveringFiles} types={types} />
            </Overlay>
          )}
          {children}
        </FileTarget>
      </div>
    )
  }
}

/**
 * The tone while files are dragged over the target: `critical` as soon as one of them cannot be
 * uploaded here, `primary` when all of them can, and nothing while no files are hovering.
 */
function getHoverTone(
  hoveringFiles: FileInfo[],
  isFileAccepted: (file: FileInfo) => boolean,
): StudioCardTone | undefined {
  if (hoveringFiles.length === 0) {
    return undefined
  }
  return hoveringFiles.every(isFileAccepted) ? 'primary' : 'critical'
}

/**
 * Resolves an asset source with fallback to the default source when the resolved source
 * lacks an Uploader. For picker-mode sources (with Uploader), returns the resolved source.
 * For component-mode sources (uploadMode === 'component'), returns the resolved source
 * so the asset source component can be opened. Only falls back to default when the
 * resolved source is undefined.
 */
function resolveAssetSourceWithFallback(
  resolvedSource: AssetSource | undefined,
  defaultSource: AssetSource,
): AssetSource | null {
  if (resolvedSource === undefined) {
    return null
  }
  if (resolvedSource.Uploader) {
    return resolvedSource
  }
  if (isComponentModeAssetSource(resolvedSource)) {
    return resolvedSource
  }
  return defaultSource
}

function findMatchingAssetSource(
  schemaType: SchemaType | undefined,
  formBuilder: FIXME,
  file: File,
  assetSourceDestinationName: string | null,
): AssetSource | undefined {
  if (schemaType === undefined) {
    return undefined
  }
  return resolveUploadAssetSources(schemaType, formBuilder, file).find(
    (source) => assetSourceDestinationName === null || source.name === assetSourceDestinationName,
  )
}

interface GetFilesAndAssetSourcesOptions {
  files: File[]
  types: SchemaType[]
  assetSourceDestinationName: string | null
  formBuilder: FIXME
  defaultImageAssetSource: AssetSource
  defaultFileAssetSource: AssetSource
  assetSources?: AssetSource[]
}

function getFilesAndAssetSources(options: GetFilesAndAssetSourcesOptions): FileEntry[] {
  const {
    files,
    types,
    assetSourceDestinationName,
    formBuilder,
    defaultImageAssetSource,
    defaultFileAssetSource,
    assetSources,
  } = options
  const imageType = types.find((type) => _isType(type, 'image'))
  const fileType = types.find((type) => _isType(type, 'file'))
  const videoType = types.find((type) => _isType(type, 'sanity.video'))

  return files.map((file) => {
    // When assetSources prop is provided (e.g. from FileInput/ImageInput), use it for matching
    const imageAssetSourceFromProp =
      assetSources?.length && imageType && file.type.startsWith('image/')
        ? (assetSources.find(
            (src) => assetSourceDestinationName === null || src.name === assetSourceDestinationName,
          ) ?? assetSources[0])
        : undefined

    const resolvedImageSource =
      imageAssetSourceFromProp ??
      findMatchingAssetSource(imageType, formBuilder, file, assetSourceDestinationName)
    const imageAssetSource = resolveAssetSourceWithFallback(
      resolvedImageSource,
      defaultImageAssetSource,
    )

    if (
      imageType &&
      file.type.startsWith('image/') &&
      imageAssetSource &&
      matchesSchemaTypeAccept(file, imageType, 'image')
    ) {
      return {
        file,
        schemaType: imageType,
        assetSource: imageAssetSource,
      }
    }

    const fileAssetSourceFromProp =
      assetSources?.length && fileType
        ? (assetSources.find(
            (src) => assetSourceDestinationName === null || src.name === assetSourceDestinationName,
          ) ?? assetSources[0])
        : undefined

    const resolvedFileSource =
      fileAssetSourceFromProp ??
      findMatchingAssetSource(fileType, formBuilder, file, assetSourceDestinationName)
    const fileAssetSource = resolveAssetSourceWithFallback(
      resolvedFileSource,
      defaultFileAssetSource,
    )

    if (fileType && fileAssetSource) {
      if (!matchesSchemaTypeAccept(file, fileType, 'file')) {
        return {
          file,
          schemaType: fileType,
          assetSource: null,
        }
      }
      return {
        file,
        schemaType: fileType,
        assetSource: fileAssetSource,
      }
    }

    let videoAssetSource: AssetSource | null = null
    if (
      videoType &&
      file.type.startsWith('video/') &&
      matchesSchemaTypeAccept(file, videoType, 'video')
    ) {
      if (assetSources && assetSources.length > 0) {
        const matchingSource = assetSources.find(
          (src) => assetSourceDestinationName === null || src.name === assetSourceDestinationName,
        )
        videoAssetSource = matchingSource ?? assetSources[0] ?? null
      } else {
        const resolvedVideoSource = findMatchingAssetSource(
          videoType,
          formBuilder,
          file,
          assetSourceDestinationName,
        )
        videoAssetSource = resolveAssetSourceWithFallback(
          resolvedVideoSource,
          defaultFileAssetSource,
        )
      }
    }

    if (videoType && file.type.startsWith('video/') && videoAssetSource) {
      return {
        file,
        schemaType: videoType,
        assetSource: videoAssetSource,
      }
    }

    return {
      file,
      schemaType: null,
      assetSource: null,
    }
  })
}
