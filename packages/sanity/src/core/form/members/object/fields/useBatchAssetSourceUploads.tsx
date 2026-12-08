import {
  type AssetFromSource,
  type AssetSource,
  type AssetSourceUploader,
  type SchemaType,
} from '@sanity/types'
import {useToast} from '@sanity/ui/toast'
import noop from 'lodash-es/noop.js'
import {type ReactElement, useCallback, useEffect, useRef, useState} from 'react'

import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {createProtoArrayValue} from '../../../inputs/arrays/ArrayOfObjectsInput/createProtoArrayValue'
import {pushAlreadyExistsWarnings} from '../../../inputs/files/common/alreadyExistsWarning'
import {set, unset} from '../../../patch/patch'
import {PatchEvent} from '../../../patch/PatchEvent'
import {UPLOAD_STATUS_KEY} from '../../../studio/uploads/constants'
import {createInitialUploadPatches} from '../../../studio/uploads/utils'
import {type ArrayInputInsertEvent} from '../../../types/event'
import {type InputOnSelectFileFunctionProps} from '../../../types/inputProps'
import {type ObjectItem} from '../../../types/itemProps'

interface BatchItem {
  uploader: AssetSourceUploader
  fileId: string
}

/**
 * Uploads every file of a multi-file drop through one uploader and one source
 * component, for asset sources with `batchUploads`. Each file still gets its
 * own array item, inserted in drop order when the drop lands.
 *
 * The source maps each asset it passes to `onSelect` back to its file through
 * `uploadFileId`, and must do so before writing that file's terminal status.
 * Items whose file fails or is aborted are removed instead of being left
 * empty. A source that leaves `uploadFileId` out still works: its assets fill
 * the items of the files that completed, in drop order, once the batch is done.
 */
export function useBatchAssetSourceUploads(props: {
  handleChange: (event: PatchEvent) => void
  handleInsert: (event: ArrayInputInsertEvent<ObjectItem>) => void
  selectAssets: (assets: AssetFromSource[], schemaType: SchemaType, key: string) => void
}) {
  const {handleChange, handleInsert, selectAssets} = props
  const {push: pushToast} = useToast()
  const {t} = useTranslation()

  const [components, setComponents] = useState<ReactElement[]>([])
  const queueRef = useRef<InputOnSelectFileFunctionProps[]>([])
  const itemsRef = useRef<Record<string, BatchItem>>({})

  const startBatch = (assetSource: AssetSource, schemaType: SchemaType, files: File[]) => {
    const Uploader = assetSource.Uploader
    if (!Uploader) return

    const protoItems = files.map(() => createProtoArrayValue(schemaType))
    const keys = protoItems.map((item) => item._key)
    const batchId = keys[0]

    handleInsert({items: protoItems, position: 'after', referenceItem: -1, open: false})
    files.forEach((file, index) => {
      handleChange(PatchEvent.from(createInitialUploadPatches(file)).prefixAll({_key: keys[index]}))
    })

    const uploader = new Uploader()
    const uploadFiles = uploader.upload(files, {schemaType})
    const keyByFileId = new Map(uploadFiles.map((file, index) => [file.id, keys[index]]))
    for (const [fileId, key] of keyByFileId) {
      itemsRef.current[key] = {uploader, fileId}
    }

    const linkedKeys = new Set<string>()
    const assetsWithoutFileId: AssetFromSource[] = []

    const isTracked = (key: string | undefined): key is string =>
      key !== undefined && key in itemsRef.current
    const finishItem = (key: string) => {
      delete itemsRef.current[key]
      handleChange(PatchEvent.from([unset([{_key: key}, UPLOAD_STATUS_KEY])]))
    }
    const removeItem = (key: string) => {
      delete itemsRef.current[key]
      handleChange(PatchEvent.from([unset([{_key: key}])]))
    }

    const handleSelect = (assets: AssetFromSource[]) => {
      for (const asset of assets) {
        if (!asset.uploadFileId) {
          assetsWithoutFileId.push(asset)
          continue
        }
        const key = keyByFileId.get(asset.uploadFileId)
        if (isTracked(key)) {
          linkedKeys.add(key)
          selectAssets([asset], schemaType, key)
        }
      }
    }

    let unsubscribe = noop
    unsubscribe = uploader.subscribe((event) => {
      switch (event.type) {
        case 'progress': {
          const key = keyByFileId.get(event.file.id)
          if (!isTracked(key)) break
          handleChange(
            PatchEvent.from([
              set(Math.max(2, event.progress), [{_key: key}, UPLOAD_STATUS_KEY, 'progress']),
              set(new Date().toISOString(), [{_key: key}, UPLOAD_STATUS_KEY, 'updatedAt']),
            ]),
          )
          break
        }
        case 'status': {
          const key = keyByFileId.get(event.file.id)
          if (!isTracked(key)) break
          if (event.status === 'error' || event.status === 'aborted') {
            removeItem(key)
          } else if (
            (event.status === 'complete' || event.status === 'alreadyExists') &&
            linkedKeys.has(key)
          ) {
            finishItem(key)
          }
          break
        }
        case 'error':
          event.files.forEach((file) => console.error(file.error))
          pushToast({
            status: 'error',
            description: t('asset-sources.common.uploader.upload-failed.description'),
            title: t('asset-sources.common.uploader.upload-failed.title'),
          })
          break
        case 'all-complete':
          // Duplicate-detection warnings must be pushed from here —
          // see the doc comment on pushAlreadyExistsWarnings.
          pushAlreadyExistsWarnings({files: event.files, push: pushToast, t})
          for (const file of event.files) {
            const key = keyByFileId.get(file.id)
            if (!isTracked(key)) continue
            const succeeded = file.status === 'complete' || file.status === 'alreadyExists'
            const asset =
              succeeded && !linkedKeys.has(key) ? assetsWithoutFileId.shift() : undefined
            if (asset) {
              linkedKeys.add(key)
              selectAssets([asset], schemaType, key)
            }
            if (linkedKeys.has(key)) finishItem(key)
            else removeItem(key)
          }
          unsubscribe()
          setComponents((prev) => prev.filter((element) => element.key !== batchId))
          break
        default:
      }
    })

    const AssetSourceComponent = assetSource.component
    setComponents((prev) => [
      ...prev,
      <AssetSourceComponent
        key={batchId}
        assetSource={assetSource}
        action="upload"
        onSelect={handleSelect}
        accept="*/*"
        onClose={noop}
        selectedAssets={[]}
        selectionType="single"
        uploader={uploader}
      />,
    ])
  }

  const startBatchRef = useRef(startBatch)
  useEffect(() => {
    startBatchRef.current = startBatch
  })

  // An upload target hands a drop over one file at a time, synchronously, so
  // every file queued before the microtask runs belongs to the same drop.
  const flush = useCallback(() => {
    const queued = queueRef.current
    queueRef.current = []
    const groups: {assetSource: AssetSource; schemaType: SchemaType; files: File[]}[] = []
    for (const {assetSource, schemaType, file} of queued) {
      const group = groups.find(
        (candidate) => candidate.assetSource === assetSource && candidate.schemaType === schemaType,
      )
      if (group) group.files.push(file)
      else groups.push({assetSource, schemaType, files: [file]})
    }
    for (const group of groups) {
      startBatchRef.current(group.assetSource, group.schemaType, group.files)
    }
  }, [])

  const queueFile = useCallback(
    (file: InputOnSelectFileFunctionProps) => {
      queueRef.current.push(file)
      if (queueRef.current.length === 1) queueMicrotask(flush)
    },
    [flush],
  )

  /** Aborts the upload behind a batch item. Returns whether the item belonged to a batch. */
  const abortItem = useCallback((key: string): boolean => {
    const item = itemsRef.current[key]
    if (!item) return false
    delete itemsRef.current[key]
    const file = item.uploader.getFiles().find((candidate) => candidate.id === item.fileId)
    if (file && (file.status === 'pending' || file.status === 'uploading')) {
      item.uploader.abort(file)
    }
    return true
  }, [])

  return {components, queueFile, abortItem}
}
