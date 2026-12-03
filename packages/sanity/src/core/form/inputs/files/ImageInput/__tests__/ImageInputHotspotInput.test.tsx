import {createImageUrlBuilder} from '@sanity/image-url'
import {waitFor} from '@testing-library/react'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'

import {observeImageAssetStub} from '../../../../../../../test/fixtures/assetSourceMocks'
import {renderImageInput} from '../../../../../../../test/form/renderImageInput'
import {type AssetAccessPolicy} from '../../types'
import {ImageInputHotspotInput} from '../ImageInputHotspotInput'
import {type BaseImageInputProps} from '../types'

const TOKEN = 'sk-hotspot-token'
const IMAGE_URL_BUILDER = createImageUrlBuilder({projectId: 'test', dataset: 'test'})

const mocks = vi.hoisted(() => ({
  token: undefined as string | undefined,
}))

vi.mock('../../../../studio/assetSourceMediaLibrary/hooks/useToken', () => ({
  useToken: () => mocks.token,
}))

const IMAGE_VALUE = {
  _type: 'image',
  asset: {
    _ref: 'image-26db46ec62059d6cd491b4343afaecc92ff1b4d5-100x100-jpg',
    _type: 'reference',
  },
}

const IMAGE_URL = IMAGE_URL_BUILDER.image(IMAGE_VALUE.asset).url()

const renderHotspotDialog = (accessPolicy: AssetAccessPolicy) =>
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
    render: (inputProps: BaseImageInputProps) => (
      <ImageInputHotspotInput
        accessPolicy={accessPolicy}
        handleCloseDialog={() => undefined}
        imageInputProps={{...inputProps, value: IMAGE_VALUE}}
        inputProps={inputProps}
        isImageToolEnabled
      />
    ),
  })

describe('ImageInputHotspotInput', () => {
  beforeEach(() => {
    mocks.token = TOKEN
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        blob: async () => new Blob(['image-bytes'], {type: 'image/jpeg'}),
      }),
    )
  })

  afterEach(() => {
    mocks.token = undefined
    vi.unstubAllGlobals()
  })

  it('sends a bearer token when loading a private image in the hotspot dialog', async () => {
    await renderHotspotDialog('private')

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        IMAGE_URL,
        expect.objectContaining({
          headers: {Authorization: `Bearer ${TOKEN}`},
        }),
      )
    })
  })

  it('does not send a bearer token when loading a public image in the hotspot dialog', async () => {
    await renderHotspotDialog('public')

    expect(fetch).not.toHaveBeenCalled()
  })
})
