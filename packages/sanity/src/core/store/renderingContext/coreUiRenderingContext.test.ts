import {afterEach, describe, expect, it, onTestFinished, vi} from 'vitest'

import {coreUiRenderingContext, storedCoreUiRenderingContext} from './coreUiRenderingContext'
import {type DefaultRenderingContext} from './types'

const coreUiProductionContext = {
  mode: 'core-ui',
  env: 'production',
}

const coreUiStagingContext = {
  mode: 'core-ui',
  env: 'staging',
}

const coreUiUnsupportedContext = {
  mode: 'evil-mode',
  env: 'production',
}

it('ignores the `_context` URL search parameter if the mode is not "core-ui"', async () => {
  await expect(() => coreUiRenderingContext(urlSearch(coreUiUnsupportedContext))).toMatchEmissions([
    [undefined, undefined],
  ])
})

it('parses the `_context` URL search parameter', async () => {
  await expect(() => coreUiRenderingContext(urlSearch(coreUiProductionContext))).toMatchEmissions([
    [
      undefined,
      {
        name: 'coreUi',
        metadata: {
          environment: 'production',
        },
      },
    ],
  ])

  await expect(() => coreUiRenderingContext(urlSearch(coreUiStagingContext))).toMatchEmissions([
    [
      undefined,
      {
        name: 'coreUi',
        metadata: {
          environment: 'staging',
        },
      },
    ],
  ])
})

it('fails gracefully if the `_context` URL search parameter cannot be parsed', async () => {
  vi.spyOn(console, 'warn').mockImplementation(() => {})
  const invalidCoreUiContextString = urlSearch(coreUiProductionContext).slice(0, -10)

  await expect(() => coreUiRenderingContext(invalidCoreUiContextString)).toMatchEmissions([
    [undefined, undefined],
  ])
  expect(console.warn).toHaveBeenCalledWith('Error parsing rendering context:', expect.any(Error))
})

describe('across a reload of the frame, which drops the `_context` URL search parameter', () => {
  afterEach(() => sessionStorage.clear())

  const coreUiProductionRenderingContext = {
    name: 'coreUi',
    metadata: {
      environment: 'production',
    },
  }

  it('restores the context the `_context` URL search parameter provided', async () => {
    stubRenderedInFrame()
    await expect(() => coreUiRenderingContext(urlSearch(coreUiProductionContext))).toMatchEmissions(
      [[undefined, coreUiProductionRenderingContext]],
    )

    await expect(() => storedCoreUiRenderingContext()).toMatchEmissions([
      [undefined, coreUiProductionRenderingContext],
    ])
  })

  it('restores nothing outside a frame', async () => {
    await expect(() => coreUiRenderingContext(urlSearch(coreUiProductionContext))).toMatchEmissions(
      [[undefined, coreUiProductionRenderingContext]],
    )

    await expect(() => storedCoreUiRenderingContext()).toMatchEmissions([[undefined, undefined]])
  })

  it('keeps the context of the latest `_context` URL search parameter', async () => {
    stubRenderedInFrame()
    await expect(() => coreUiRenderingContext(urlSearch(coreUiStagingContext))).toMatchEmissions([
      [undefined, {name: 'coreUi', metadata: {environment: 'staging'}}],
    ])
    await expect(() => coreUiRenderingContext(urlSearch(coreUiProductionContext))).toMatchEmissions(
      [[undefined, coreUiProductionRenderingContext]],
    )

    await expect(() => storedCoreUiRenderingContext()).toMatchEmissions([
      [undefined, coreUiProductionRenderingContext],
    ])
  })

  it('does not keep a `_context` URL search parameter whose mode is not "core-ui"', async () => {
    stubRenderedInFrame()
    await expect(() =>
      coreUiRenderingContext(urlSearch(coreUiUnsupportedContext)),
    ).toMatchEmissions([[undefined, undefined]])

    await expect(() => storedCoreUiRenderingContext()).toMatchEmissions([[undefined, undefined]])
  })

  it('leaves a context resolved earlier in the pipeline untouched', async () => {
    stubRenderedInFrame()
    await expect(() => coreUiRenderingContext(urlSearch(coreUiProductionContext))).toMatchEmissions(
      [[undefined, coreUiProductionRenderingContext]],
    )
    const defaultContext: DefaultRenderingContext = {name: 'default', metadata: {}}

    await expect(() => storedCoreUiRenderingContext()).toMatchEmissions([
      [defaultContext, defaultContext],
    ])
  })

  it('restores nothing when session storage is unavailable', async () => {
    stubRenderedInFrame()
    const getItem = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Storage is disabled')
    })
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Storage is disabled')
    })
    onTestFinished(() => {
      getItem.mockRestore()
      setItem.mockRestore()
    })

    await expect(() => coreUiRenderingContext(urlSearch(coreUiProductionContext))).toMatchEmissions(
      [[undefined, coreUiProductionRenderingContext]],
    )
    await expect(() => storedCoreUiRenderingContext()).toMatchEmissions([[undefined, undefined]])
  })
})

function stubRenderedInFrame() {
  const top = vi.spyOn(window, 'top', 'get').mockReturnValue(null)
  onTestFinished(() => top.mockRestore())
}

function urlSearch(context: unknown): string {
  return new URLSearchParams({
    _context: JSON.stringify(context),
  }).toString()
}
