import {describe, expect, it} from 'vitest'

import {type Manifest} from '../../types'
import {type ManifestBucket, updateManifestWith} from '../updateManifestWith'

class StorageError extends Error {
  constructor(public code: number) {
    super(`Storage error ${code}`)
    this.name = 'StorageError'
  }
}

// One object in a bucket with Cloud Storage's generation semantics: every write bumps the
// generation, and `ifGenerationMatch: 0` only writes when the object does not exist.
function createManifestBucket(options: {
  manifest?: Manifest | string
  failGetMetadata?: number
  failDownload?: number
  metadata?: {generation?: number}
}) {
  const state = {
    contents:
      typeof options.manifest === 'string' ? options.manifest : JSON.stringify(options.manifest),
    exists: options.manifest !== undefined,
    generation: options.manifest === undefined ? 0 : 7,
    saves: 0,
  }
  const bucket: ManifestBucket = {
    file: () => ({
      async getMetadata() {
        if (options.failGetMetadata) throw new StorageError(options.failGetMetadata)
        if (!state.exists) throw new StorageError(404)
        return [options.metadata ?? {generation: state.generation}]
      },
      async download() {
        if (options.failDownload) throw new StorageError(options.failDownload)
        return [Buffer.from(state.contents ?? '')]
      },
      async save(data, saveOptions) {
        const expected = saveOptions.preconditionOpts?.ifGenerationMatch
        const conflict =
          expected === 0 ? state.exists : expected !== undefined && expected !== state.generation
        if (conflict) {
          throw new StorageError(412)
        }
        state.contents = String(data)
        state.exists = true
        state.generation++
        state.saves++
      },
    }),
  }
  return {bucket, state}
}

const existing: Manifest = {
  updatedAt: '2026-12-01T00:00:00.000Z',
  packages: {sanity: {versions: [{version: '6.0.0', timestamp: 1}]}},
}

function addVersion(manifest: Manifest | undefined): Manifest {
  return {
    updatedAt: '2026-12-02T00:00:00.000Z',
    packages: {
      ...manifest?.packages,
      vision: {versions: [{version: '6.0.1', timestamp: 2}]},
    },
  }
}

describe('updateManifestWith()', () => {
  it('applies the update to the existing manifest', async () => {
    const {bucket, state} = createManifestBucket({manifest: existing})

    await updateManifestWith(bucket, addVersion)

    expect(Object.keys(JSON.parse(state.contents!).packages)).toEqual(['sanity', 'vision'])
  })

  it('creates the manifest when the file does not exist', async () => {
    const {bucket, state} = createManifestBucket({})

    await updateManifestWith(bucket, addVersion)

    expect(Object.keys(JSON.parse(state.contents!).packages)).toEqual(['vision'])
  })

  it.each([
    ['the metadata read fails', {failGetMetadata: 503}],
    ['the metadata read is denied', {failGetMetadata: 403}],
    ['the download fails', {failDownload: 500}],
    ['the manifest is not valid JSON', {manifest: '{"packages":'}],
    ['the manifest has no generation', {metadata: {}}],
  ])('stops without saving when %s', async (_, options) => {
    const {bucket, state} = createManifestBucket({manifest: existing, ...options})

    await expect(updateManifestWith(bucket, addVersion)).rejects.toThrow()
    expect(state.saves).toBe(0)
  })

  it('fails when another run changed the manifest after it was read', async () => {
    const {bucket, state} = createManifestBucket({manifest: existing})

    await expect(
      updateManifestWith(bucket, (manifest) => {
        state.generation++
        return addVersion(manifest)
      }),
    ).rejects.toThrow('Error updating manifest file')
    expect(state.saves).toBe(0)
  })

  it('does not overwrite a manifest that another run created after the read', async () => {
    const {bucket, state} = createManifestBucket({})

    await expect(
      updateManifestWith(bucket, (manifest) => {
        state.exists = true
        state.contents = JSON.stringify(existing)
        return addVersion(manifest)
      }),
    ).rejects.toThrow('Error updating manifest file')
    expect(JSON.parse(state.contents!)).toEqual(existing)
  })
})
