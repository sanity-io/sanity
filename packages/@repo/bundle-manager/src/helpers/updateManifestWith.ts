import {type FileMetadata, type SaveData, type SaveOptions} from '@google-cloud/storage'

import {type Manifest} from '../types'

/** The part of a Cloud Storage `Bucket` that the manifest update uses. */
export interface ManifestBucket {
  file(name: string): ManifestFile
}

interface ManifestFile {
  getMetadata(): Promise<[Pick<FileMetadata, 'generation'>, ...unknown[]]>
  download(): Promise<[Buffer]>
  save(data: SaveData, options: SaveOptions): Promise<void>
}

export async function updateManifestWith(
  bucket: ManifestBucket,
  updater: (manifest: Manifest | undefined) => Manifest | undefined,
) {
  // note: look into enabling versioning on the bucket
  const file = bucket.file('modules/v1/manifest-v1.json')

  const {generation, manifest: existingManifest} = await readManifest(file)

  const updatedManifest = updater(existingManifest)
  if (!updatedManifest) {
    return
  }

  try {
    await file.save(JSON.stringify(updatedManifest), {
      preconditionOpts: {
        // Note: Object Versioning needs to be enabled on the bucket for this to work
        ifGenerationMatch: generation,
      },
      contentType: 'application/json',
      metadata: {
        // no-cache to help with consistency across pods when this manifest
        // is downloaded in the module-server
        cacheControl: 'no-cache, max-age=0',
      },
    })
  } catch (error) {
    throw new Error('Error updating manifest file', {cause: error})
  }
}

// Only a missing file counts as "no manifest". Any other read failure must stop the run, since
// the updater would otherwise build a manifest from scratch and the save would replace the live one.
async function readManifest(
  file: ManifestFile,
): Promise<{generation: string | number; manifest: Manifest | undefined}> {
  let generation: string | number | undefined
  try {
    const [metadata] = await file.getMetadata()
    generation = metadata.generation
  } catch (error) {
    if (hasStatus(error, 404)) {
      // Generation 0 makes the save fail if another run created the file meanwhile
      return {generation: 0, manifest: undefined}
    }
    throw new Error('Could not read the manifest file', {cause: error})
  }
  if (generation === undefined) {
    throw new Error('The manifest file has no generation')
  }

  try {
    const [contents] = await file.download()
    return {generation, manifest: JSON.parse(contents.toString())}
  } catch (error) {
    throw new Error('Could not read the manifest file', {cause: error})
  }
}

function hasStatus(error: unknown, status: number): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === status
}
