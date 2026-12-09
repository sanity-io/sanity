import {createImageUrlBuilder} from '@sanity/image-url'
import {screen, waitFor, within} from '@testing-library/react'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'

import {observeImageAssetStub} from '../../../../../../../test/fixtures/assetSourceMocks'
import {renderImageInput} from '../../../../../../../test/form/renderImageInput'
import {type AssetAccessPolicy} from '../../types'
import {BaseImageInput} from '../ImageInput'

const PRIVATE_TOKEN = 'sk-hotspot-private-token'
const BLOB_URL = 'blob:hotspot-image'
const IMAGE_URL_BUILDER = createImageUrlBuilder({projectId: 'test', dataset: 'test'})

const mocks = vi.hoisted(() => ({
  accessPolicy: 'public' as AssetAccessPolicy,
  token: undefined as string | undefined,
}))

vi.mock('../../../../studio/assetSourceMediaLibrary/hooks/useToken', () => ({
  useToken: () => mocks.token,
}))

vi.mock('../useAccessPolicy', () => ({
  useAccessPolicy: () => mocks.accessPolicy,
}))

vi.mock('../../ImageToolInput/ImageToolInput.lazy', () => ({
  default: ({imageUrl}: {imageUrl: string}) => (
    <img alt="" data-testid="hotspot-tool-image" src={imageUrl} />
  ),
}))

const IMAGE_VALUE = {
  _type: 'image',
  asset: {
    _ref: 'image-26db46ec62059d6cd491b4343afaecc92ff1b4d5-100x100-jpg',
    _type: 'reference',
  },
}

const IMAGE_URL = IMAGE_URL_BUILDER.image(IMAGE_VALUE.asset).url()

const HOTSPOT_PATH = ['hotspot']

const renderHotspotDialog = () =>
  renderImageInput({
    configOverrides: {mediaLibrary: {enabled: false}},
    fieldDefinition: {
      name: 'mainImage',
      title: 'Main image',
      type: 'image',
      options: {hotspot: true},
    },
    imageUrlBuilder: IMAGE_URL_BUILDER,
    observeAsset: observeImageAssetStub,
    props: {documentValue: {mainImage: IMAGE_VALUE}},
    render: (inputProps) => (
      <BaseImageInput {...inputProps} focusPath={HOTSPOT_PATH} value={IMAGE_VALUE} />
    ),
  })

describe('ImageInput hotspot dialog', () => {
  beforeEach(() => {
    mocks.accessPolicy = 'public'
    mocks.token = undefined
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        blob: async () => new Blob(['image-bytes'], {type: 'image/jpeg'}),
      }),
    )
    // A subclass, not a plain object: the lazily imported hotspot tool is resolved through `new URL`.
    vi.stubGlobal(
      'URL',
      class extends URL {
        static override createObjectURL() {
          return BLOB_URL
        }
        static override revokeObjectURL() {}
      },
    )
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('loads a private image with a bearer token and shows the blob url in the hotspot tool', async () => {
    mocks.accessPolicy = 'private'
    mocks.token = PRIVATE_TOKEN
    await renderHotspotDialog()

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        IMAGE_URL,
        expect.objectContaining({headers: {Authorization: `Bearer ${PRIVATE_TOKEN}`}}),
      )
    })
    const toolImage = await screen.findByTestId('hotspot-tool-image')
    expect(toolImage).toHaveAttribute('src', BLOB_URL)
  })

  it('loads a public image directly in the hotspot tool without a bearer token', async () => {
    await renderHotspotDialog()

    const toolImage = await screen.findByTestId('hotspot-tool-image')
    expect(toolImage).toHaveAttribute('src', IMAGE_URL)
    expect(within(screen.getByRole('dialog')).queryByTestId('loading-block')).toBeNull()
    expect(fetch).not.toHaveBeenCalled()
  })
})
