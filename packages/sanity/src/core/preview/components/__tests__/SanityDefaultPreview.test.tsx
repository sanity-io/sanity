import {
  isImageSource,
  isSanityImageUrl,
  parseImageAssetUrl,
  tryGetImageDimensions,
} from '@sanity/asset-utils'
import {createImageUrlBuilder} from '@sanity/image-url'
import {ThemeProvider} from '@sanity/ui'
import {buildTheme} from '@sanity/ui/theme'
import {render, screen, waitFor} from '@testing-library/react'
import {type ComponentType} from 'react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {
  type PreviewLayoutKey,
  type PreviewMediaDimensions,
  type PreviewProps,
} from '../../../components/previews/types'
import {useImageUrl} from '../../../form/inputs/files/ImageInput/useImageUrl'
import {useClient} from '../../../hooks/useClient'
import {_previewComponents} from '../_previewComponents'
import {SanityDefaultPreview} from '../SanityDefaultPreview'

vi.mock('@sanity/asset-utils')
vi.mock('../../../hooks/useClient')
vi.mock('../../../form/inputs/files/ImageInput/useImageUrl')
vi.mock('@sanity/image-url')

// The video thumbnail still draws with `@sanity/ui`, which needs its theme
const theme = buildTheme()

const playbackInfo = {
  id: 'playback-id',
  thumbnail: {url: 'https://image.example/thumbnail.jpg'},
  animated: {url: ''},
  storyboard: {url: ''},
  stream: {url: ''},
  duration: 1,
  aspectRatio: 2,
}

function createMockClient() {
  return {
    request: vi.fn().mockResolvedValue(playbackInfo),
    observable: {
      request: vi.fn(),
    },
  }
}

let mockClient = createMockClient()
let capturedMedia: unknown
let capturedMediaDimensions: PreviewMediaDimensions | undefined

vi.mock('../_previewComponents', () => {
  const captureProps = (props: {media?: unknown; mediaDimensions?: PreviewMediaDimensions}) => {
    capturedMedia = props.media
    capturedMediaDimensions = props.mediaDimensions
    return null
  }
  return {
    _previewComponents: {
      default: vi.fn(captureProps),
      blockImage: vi.fn(captureProps),
    },
  }
})

beforeEach(() => {
  vi.clearAllMocks()
  capturedMedia = undefined
  capturedMediaDimensions = undefined
  mockClient = createMockClient()

  // oxlint-disable-next-line typescript/no-deprecated -- test mock of useClient return type
  vi.mocked(useClient).mockReturnValue(mockClient as unknown as ReturnType<typeof useClient>)
  vi.mocked(createImageUrlBuilder).mockReturnValue({} as ReturnType<typeof createImageUrlBuilder>)
  vi.mocked(useImageUrl).mockReturnValue({
    url: 'https://cdn.sanity.io/transformed.jpg',
    isLoading: false,
  })
})

function renderPreview(media: PreviewProps['media'], title = 'Test'): void {
  render(<SanityDefaultPreview layout="default" media={media} title={title} />)
}

function renderBlockImagePreview(
  media: PreviewProps['media'],
  mediaDimensions?: PreviewMediaDimensions,
): void {
  render(
    <SanityDefaultPreview
      layout="blockImage"
      media={media}
      mediaDimensions={mediaDimensions}
      title="Test"
    />,
  )
}

describe('SanityDefaultPreview - Sanity URL handling (fix/edx-1307)', () => {
  it('should handle valid Sanity image URL strings without crashing', () => {
    const sanityUrl = 'https://cdn.sanity.io/images/project/dataset/abc123-1920x1080.jpg'

    vi.mocked(isSanityImageUrl).mockReturnValue(true)
    // @ts-expect-error -- pre-existing, fix later
    vi.mocked(parseImageAssetUrl).mockReturnValue({
      assetId: 'image-abc123-1920x1080-jpg',
      projectId: 'project',
      dataset: 'dataset',
      type: 'image',
      width: 1920,
      height: 1080,
    })

    // @ts-expect-error -- pre-existing, fix later
    vi.mocked(_previewComponents.default).mockImplementation((props: {media?: unknown}) => {
      capturedMedia = props.media
      if (typeof capturedMedia === 'function') {
        capturedMedia({dimensions: {width: 100, height: 100, fit: 'crop', dpr: 1}})
      }
      return null
    })

    renderPreview(sanityUrl)

    expect(isSanityImageUrl).toHaveBeenCalledWith(sanityUrl)
    expect(typeof capturedMedia).toBe('function')
    expect(parseImageAssetUrl).toHaveBeenCalled()
  })

  it('should handle malformed/invalid Sanity-like URL strings gracefully', () => {
    const invalidUrl = 'https://not-a-sanity-url.com/image.jpg'

    vi.mocked(isSanityImageUrl).mockReturnValue(false)

    renderPreview(invalidUrl)

    expect(parseImageAssetUrl).toHaveBeenCalledTimes(0)
    expect(capturedMedia).toBe(invalidUrl)
  })

  it('should handle valid image sources (asset objects) as before', () => {
    vi.mocked(isSanityImageUrl).mockReturnValue(false)

    const imageSource = {
      _type: 'image',
      asset: {_ref: 'image-abc123-1920x1080-jpg', _type: 'reference'},
    }

    renderPreview(imageSource)

    expect(typeof capturedMedia).toBe('function')
    expect(parseImageAssetUrl).toHaveBeenCalledTimes(0)
  })
})

describe('SanityDefaultPreview - video media', () => {
  const asset = {
    _type: 'globalDocumentReference' as const,
    _ref: 'media-library:library-id:video-asset-instance-id',
    _resource: {type: 'media-library' as const, id: 'library-id'},
  }
  const media = {
    _type: 'globalDocumentReference' as const,
    _ref: 'media-library:library-id:asset-container-id',
    _resource: {type: 'media-library' as const, id: 'library-id'},
  }

  it('renders a thumbnail for a normalized sanity.video media value', async () => {
    const video = {_type: 'sanity.video' as const, asset, media}
    const dimensions = {width: 160, height: 90, fit: 'crop' as const, dpr: 2}

    renderPreview(video)

    expect(typeof capturedMedia).toBe('function')
    const VideoMediaPreview = capturedMedia as ComponentType<{
      dimensions: PreviewMediaDimensions
    }>
    render(
      <ThemeProvider theme={theme}>
        <VideoMediaPreview dimensions={dimensions} />
      </ThemeProvider>,
    )

    await waitFor(() => {
      expect(screen.getByTestId('video-thumbnail-image')).toHaveAttribute(
        'src',
        'https://image.example/thumbnail.jpg',
      )
    })
    expect(mockClient.request).toHaveBeenCalledWith(
      expect.objectContaining({
        url: '/media-libraries/library-id/video/video-asset-instance-id/playback-info',
      }),
    )
  })

  it('keeps the video media renderer stable across unrelated title updates', () => {
    const video = {_type: 'sanity.video' as const, asset, media}

    const {rerender} = render(
      <SanityDefaultPreview layout="default" media={video} title="Title A" />,
    )
    const firstMedia = capturedMedia

    rerender(
      <SanityDefaultPreview
        layout="default"
        media={{_type: 'sanity.video' as const, asset: {...asset}, media: {...media}}}
        title="Title B"
      />,
    )

    expect(capturedMedia).toBe(firstMedia)
  })

  it('does not treat a bare media library reference as a video', () => {
    renderPreview(asset)

    expect(typeof capturedMedia).toBe('function')
    const FallbackMedia = capturedMedia as ComponentType
    render(<FallbackMedia />)
    expect(mockClient.request).not.toHaveBeenCalled()
    expect(screen.queryByTestId('video-thumbnail-image')).not.toBeInTheDocument()
    expect(screen.queryByTestId('video-thumbnail-loading')).not.toBeInTheDocument()
  })
})

describe('SanityDefaultPreview - blockImage media dimensions', () => {
  it('should resolve actual image dimensions for blockImage layout', () => {
    vi.mocked(isSanityImageUrl).mockReturnValue(false)
    vi.mocked(isImageSource).mockReturnValue(true)
    vi.mocked(tryGetImageDimensions).mockReturnValue({
      width: 1920,
      height: 1080,
      aspectRatio: 1920 / 1080,
    })

    const imageSource = {
      _type: 'image',
      asset: {_ref: 'image-abc123-1920x1080-jpg', _type: 'reference'},
    }

    renderBlockImagePreview(imageSource)

    expect(tryGetImageDimensions).toHaveBeenCalledWith(imageSource)
    // 1920 -> capped to 600 (PREVIEW_SIZES.blockImage.media.width)
    expect(capturedMediaDimensions?.width).toBe(600)
    // 1080 * (600/1920) = 337.5 -> rounded to 338
    expect(capturedMediaDimensions?.height).toBe(338)
    expect(capturedMediaDimensions?.fit).toBe('max')
  })

  it('should not override mediaDimensions for non-blockImage layouts', () => {
    vi.mocked(isSanityImageUrl).mockReturnValue(false)
    vi.mocked(isImageSource).mockReturnValue(true)
    vi.mocked(tryGetImageDimensions).mockReturnValue({
      width: 1920,
      height: 1080,
      aspectRatio: 1920 / 1080,
    })

    const imageSource = {
      _type: 'image',
      asset: {_ref: 'image-abc123-1920x1080-jpg', _type: 'reference'},
    }

    renderPreview(imageSource)

    expect(capturedMediaDimensions).toBeUndefined()
  })

  it('should respect caller-provided mediaDimensions for blockImage layout', () => {
    vi.mocked(isSanityImageUrl).mockReturnValue(false)
    vi.mocked(isImageSource).mockReturnValue(true)
    vi.mocked(tryGetImageDimensions).mockReturnValue({
      width: 1920,
      height: 1080,
      aspectRatio: 1920 / 1080,
    })

    const imageSource = {
      _type: 'image',
      asset: {_ref: 'image-abc123-1920x1080-jpg', _type: 'reference'},
    }

    const explicitDimensions: PreviewMediaDimensions = {
      width: 200,
      height: 150,
      fit: 'crop',
    }

    renderBlockImagePreview(imageSource, explicitDimensions)

    expect(capturedMediaDimensions).toEqual(explicitDimensions)
    expect(tryGetImageDimensions).not.toHaveBeenCalled()
  })

  it('should gracefully fall back when image dimensions cannot be resolved', () => {
    vi.mocked(isSanityImageUrl).mockReturnValue(false)
    vi.mocked(isImageSource).mockReturnValue(true)
    vi.mocked(tryGetImageDimensions).mockReturnValue(undefined)

    const imageSource = {
      _type: 'image',
      asset: {_ref: 'image-broken', _type: 'reference'},
    }

    renderBlockImagePreview(imageSource)

    expect(capturedMediaDimensions).toBeUndefined()
  })
})

describe('SanityDefaultPreview - unknown layout', () => {
  // A layout can come from a persisted per-user list setting that outlives the layouts Studio
  // supports (e.g. the removed `sheetList`). Rendering it must not crash (React error #130).
  it.each(['sheetList', 'not-a-layout'])(
    'falls back to the default layout component for %s',
    (layout) => {
      render(<SanityDefaultPreview layout={layout as PreviewLayoutKey} title="Test" />)

      expect(_previewComponents.default).toHaveBeenCalled()
    },
  )
})
