import {type ComponentType} from 'react'

import {type SanityDocument} from '../documents/types'
import {type Reference} from '../reference/types'
import {type FileSchemaType, type ImageSchemaType, type SchemaType} from '../schema/types'

/** @public */
export interface EmptyProps {}

/** @public */
export interface File {
  [key: string]: unknown // We allow meta-fields on file
  asset?: Reference
}

/** @public */
export interface Image {
  [key: string]: unknown // We allow meta-fields on image
  asset?: Reference
  crop?: ImageCrop
  hotspot?: ImageHotspot
}

/** @public */
export interface Asset extends SanityDocument {
  url: string
  path: string
  assetId: string
  extension: string
  mimeType: string
  sha1hash: string
  size: number
  originalFilename?: string

  // Extensions
  label?: string
  title?: string
  description?: string

  // External asset source extensions
  creditLine?: string
  source?: AssetSourceSpec
}

/** @public */
export interface ImageAsset extends Asset {
  _type: 'sanity.imageAsset'
  metadata: ImageMetadata
}

/** @public */
export interface FileAsset extends Asset {
  _type: 'sanity.fileAsset'
  metadata: Record<string, unknown>
}

/** @public */
export interface ImageMetadata {
  [key: string]: unknown
  _type: 'sanity.imageMetadata'
  dimensions: ImageDimensions
  palette?: ImagePalette
  lqip?: string
  blurHash?: string
  thumbHash?: string
  hasAlpha: boolean
  isOpaque: boolean
}

/** @public */
export interface ImageDimensions {
  _type: 'sanity.imageDimensions'
  height: number
  width: number
  aspectRatio: number
}

/** @public */
export interface ImageCrop {
  _type?: 'sanity.imageCrop'
  left: number
  bottom: number
  right: number
  top: number
}

/** @public */
export interface ImageHotspot {
  _type?: 'sanity.imageHotspot'
  width: number
  height: number
  x: number
  y: number
}

/** @public */
export interface ImagePalette {
  _type: 'sanity.imagePalette'
  darkMuted?: ImageSwatch
  darkVibrant?: ImageSwatch
  dominant?: ImageSwatch
  lightMuted?: ImageSwatch
  lightVibrant?: ImageSwatch
  muted?: ImageSwatch
  vibrant?: ImageSwatch
}

/** @public */
export interface ImageSwatch {
  _type: 'sanity.imagePaletteSwatch'
  background: string
  foreground: string
  population: number
  title?: string
}

/** @public */
export type SwatchName =
  | 'darkMuted'
  | 'darkVibrant'
  | 'dominant'
  | 'lightMuted'
  | 'lightVibrant'
  | 'muted'
  | 'vibrant'

/** @public */
export interface AssetSourceSpec {
  id: string
  name: string
  url?: string
}

/** @public */
export type AssetFromSource = {
  kind: 'assetDocumentId' | 'file' | 'base64' | 'url'
  value: string | File
  assetDocumentProps?: ImageAsset
  mediaLibraryProps?: {
    mediaLibraryId: string
    assetId: string
    assetInstanceId: string
  }
  /**
   * The id of the `AssetSourceUploadFile` this asset was uploaded from.
   *
   * Sources that set `batchUploads` must set it on every asset they pass to
   * `onSelect` in upload mode, so the Studio can tell which dropped file each
   * asset belongs to.
   *
   * @beta
   */
  uploadFileId?: string
}

/** @public */
export type AssetSourceComponentAction = 'select' | 'upload' | 'openInSource'

/** @public */
export interface AssetSourceComponentProps {
  action?: AssetSourceComponentAction
  assetSource: AssetSource
  assetType?: 'file' | 'image' | 'sanity.video'
  accept: string
  selectionType: 'single'
  dialogHeaderTitle?: React.ReactNode
  selectedAssets: Asset[]
  onClose: () => void
  onSelect: (assetFromSource: AssetFromSource[]) => void
  onChangeAction?: (action: AssetSourceComponentAction) => void
  schemaType?: ImageSchemaType | FileSchemaType
  /**
   * The uploader instance for tracking upload progress.
   *
   * When `action` is `'upload'`:
   * - If `uploader` is provided: Picker mode. Files are available via
   *   `uploader.getFiles()`. The source should upload these files and report
   *   progress via the uploader.
   * - If `uploader` is undefined: Component mode. The source should show its
   *   own file selection UI, handle uploads internally, and call `onSelect`
   *   when complete.
   *
   * @beta
   */
  uploader?: AssetSourceUploader
  /**
   * The asset to open in source. Only provided when action is 'openInSource'.
   * @beta
   */
  assetToOpen?: Asset
}

/** @public */
export type AssetMetadataType =
  | 'location'
  | 'exif'
  | 'image'
  | 'palette'
  | 'lqip'
  | 'blurhash'
  | 'thumbhash'
  | 'none'

/** @beta */
export type AssetSourceUploaderClass = new (...args: any[]) => AssetSourceUploader

/**
 * The result of calling `AssetSource.openInSource`.
 * @beta
 */
export type AssetSourceOpenInSourceResult =
  | {type: 'url'; url: string; target?: '_blank' | '_self'}
  | {type: 'component'}
  | false
  | undefined

/** @public */
export interface AssetSource {
  name: string
  /** @deprecated provide `i18nKey` instead */
  title?: string

  i18nKey?: string
  component: ComponentType<AssetSourceComponentProps>
  icon?: ComponentType
  /** @beta */
  Uploader?: AssetSourceUploaderClass
  /**
   * Specifies how uploads should be initiated for this source.
   *
   * - `'picker'` (default): The studio opens a native file picker first,
   *   then passes the selected files to the source via the `uploader` prop.
   *   Progress is tracked via the uploader and shown in the studio UI.
   *
   * - `'component'`: The studio renders the source component directly with
   *   `action: 'upload'`. The source provides its own UI for selecting and
   *   uploading files, and tracks progress internally. When complete, the
   *   source calls `onSelect` with the uploaded assets.
   *
   * @beta
   */
  uploadMode?: 'picker' | 'component'
  /**
   * Whether the source accepts every file of a multi-file drop in one upload.
   *
   * By default an array input hands each dropped file to its own uploader and
   * source component. With `batchUploads`, the array input creates one
   * uploader and one source component for the whole drop, and the source
   * passes each uploaded asset to `onSelect` with the `uploadFileId` of the
   * file it came from, before writing that file's terminal status. `onSelect`
   * may be called more than once per batch. Items whose file errors or is
   * aborted are removed from the array.
   *
   * Only applies to `uploadMode: 'picker'` sources with an `Uploader`.
   *
   * @beta
   */
  batchUploads?: boolean
  /**
   * Resolve how to open an asset in its original source.
   *
   * This function is called for each AssetSource when determining if
   * "Open in Source" should be available. The plugin should check
   * `asset.source.name` to determine if it can handle this asset.
   *
   * Return values:
   * - `{ type: 'url', url: string }` - Open the URL (in new window by default)
   * - `{ type: 'component' }` - Render the asset source component with action='openInSource'
   * - `false` or `undefined` - This plugin cannot handle this asset
   *
   * @beta
   */
  openInSource?: (asset: Asset) => AssetSourceOpenInSourceResult
}

/** @beta */
export interface AssetSourceUploadFile {
  id: string
  file: globalThis.File
  progress: number // 0 to 100
  status: 'pending' | 'uploading' | 'complete' | 'error' | 'aborted' | 'alreadyExists'
  error?: Error
  result?: unknown // The upload result in the source
}
/** @beta */
export interface AssetSourceUploader {
  upload(
    files: globalThis.File[],
    options?: {
      /**
       * The schema type of the field the asset is being uploaded to.
       * May be of interest to the uploader to read file and image options.
       */
      schemaType?: SchemaType
      /**
       * The uploader may send patches directly to the field
       * Typed 'unknown' as we don't have patch definitions in sanity/types yet.
       */
      onChange?: (patch: unknown) => void
    },
  ): AssetSourceUploadFile[]
  /**
   * Abort the upload of a file
   */
  abort(file?: AssetSourceUploadFile): void
  /**
   * Get the files that are currently being uploaded
   */
  getFiles(): AssetSourceUploadFile[]
  /**
   * Subscribe to upload events from the uploader
   */
  subscribe(subscriber: (event: AssetSourceUploadEvent) => void): () => void
  /**
   * Update the status of a file. Will be emitted to subscribers.
   */
  updateFile(fileId: string, data: {progress?: number; status?: string; error?: Error}): void
  /**
   * Reset the uploader (clear files). Should be called by the uploader when all files are done.
   */
  reset(): void
}

/**
 * Emitted when a file upload is progressing
 * @beta */
export type AssetSourceUploadEventProgress = {
  type: 'progress'
  file: AssetSourceUploadFile
  progress: number
}

/**
 * Emitted when a file upload is changing status
 * @beta */
export type AssetSourceUploadEventStatus = {
  type: 'status'
  file: AssetSourceUploadFile
  status: AssetSourceUploadFile['status']
}

/**
 * Emitted when all files are done, either successfully, aborted or with errors
 * @beta */
export type AssetSourceUploadEventAllComplete = {
  type: 'all-complete'
  files: AssetSourceUploadFile[]
}

/**
 * Emitted when all files are done, either successfully, aborted or with errors
 * @beta */
export type AssetSourceUploadEventError = {
  type: 'error'
  /**
   * Files errored
   */
  files: AssetSourceUploadFile[]
}

/**
 * Emitted when all files are done, either successfully, aborted or with errors
 * @beta */
export type AssetSourceUploadEventAbort = {
  type: 'abort'
  /**
   * Files aborted
   */
  files: AssetSourceUploadFile[]
}

/** @beta */
export type AssetSourceUploadEvent =
  | AssetSourceUploadEventProgress
  | AssetSourceUploadEventStatus
  | AssetSourceUploadEventAllComplete
  | AssetSourceUploadEventError
  | AssetSourceUploadEventAbort

/** @beta */
export type AssetSourceUploadSubscriber = (event: AssetSourceUploadEvent) => void
