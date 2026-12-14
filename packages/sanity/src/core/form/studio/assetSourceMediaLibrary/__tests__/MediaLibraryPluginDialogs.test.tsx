import {type SanityClient} from '@sanity/client'
import {render} from '@testing-library/react'
import noop from 'lodash-es/noop.js'
import {type ReactNode, useRef} from 'react'
import {MediaLibraryIdsContext} from 'sanity/_singletons'
import {describe, expect, test, vi} from 'vitest'

import {createMockSanityClient} from '../../../../../../test/mocks/mockSanityClient'
import {createTestProvider} from '../../../../../../test/testUtils/TestProvider'
import {decodeJsonParams, encodeJsonParams} from '../../../../../router/utils/jsonParamsEncoding'
import {ColorSchemeProvider} from '../../../../studio/colorScheme'
import type * as FormValueMod from '../../../contexts/FormValue'

// SelectAssetsDialog calls useFormValue for validation; stub so we need not wrap FormValueProvider
// (embedding FormValueProvider alongside other imports in this file breaks RouterProvider resolution).
vi.mock('../../../contexts/FormValue', async (importOriginal) => {
  const mod = await importOriginal<typeof FormValueMod>()
  return {
    ...mod,
    useFormValue: () => undefined,
  }
})

async function renderWithStudioTree(
  client: SanityClient,
  config: {projectId: string; dataset: string; name: string},
  children: ReactNode,
) {
  const TestProvider = await createTestProvider({
    client,
    config: {
      projectId: config.projectId,
      dataset: config.dataset,
      name: config.name,
    },
  })
  return render(
    <TestProvider>
      <ColorSchemeProvider>
        <MediaLibraryIdsContext.Provider
          value={{organizationId: 'test-org-id', libraryId: 'test-library-id'}}
        >
          {children}
        </MediaLibraryIdsContext.Provider>
      </ColorSchemeProvider>
    </TestProvider>,
  )
}

describe('Media Library plugin iframe payloads', () => {
  const expectedPickerKey =
    encodeJsonParams({
      projectId: 'p1',
      dataset: 'd1',
      workspaceName: 'ws1',
    }) || undefined

  test('SelectAssetsDialog iframe src contains pickerPersistenceKey in createPluginView', async () => {
    const {SelectAssetsDialog} = await import('../shared/SelectAssetsDialog')
    const client = createMockSanityClient() as any as SanityClient
    function Harness() {
      const ref = useRef<HTMLDialogElement>(null)
      return (
        <SelectAssetsDialog
          open
          onClose={noop}
          onSelect={noop}
          ref={ref}
          selection={[]}
          pickerPersistenceKey={expectedPickerKey}
        />
      )
    }
    await renderWithStudioTree(client, {projectId: 'p1', dataset: 'd1', name: 'ws1'}, <Harness />)

    const iframe = document.querySelector<HTMLIFrameElement>('iframe[src*="createPluginView"]')
    expect(iframe).toBeTruthy()
    const src = iframe!.getAttribute('src')!
    const url = new URL(src)
    const raw = url.searchParams.get('createPluginView')
    expect(raw).toBeTruthy()
    const parsed = decodeJsonParams(raw!) as {pickerPersistenceKey?: string}
    expect(parsed.pickerPersistenceKey).toBe(expectedPickerKey)
  })

  test('OpenInSourceDialog iframe src includes pickerPersistenceKey and disableNavigation', async () => {
    const {OpenInSourceDialog} = await import('../shared/OpenInSourceDialog')
    const client = createMockSanityClient() as any as SanityClient
    await renderWithStudioTree(
      client,
      {projectId: 'p1', dataset: 'd1', name: 'ws1'},
      <OpenInSourceDialog
        pickerPersistenceKey={expectedPickerKey}
        asset={
          {
            _id: 'asset-1',
            _type: 'sanity.imageAsset',
            source: {name: 'mux', id: 'mux-asset-99'},
          } as any
        }
        dialogHeaderTitle="Open"
        selectNewAssetButtonLabel="Select"
        onClose={noop}
        onSelectNewAsset={noop}
      />,
    )

    const iframe = document.querySelector<HTMLIFrameElement>('iframe[src*="createPluginView"]')
    expect(iframe).toBeTruthy()
    const src = iframe!.getAttribute('src')!
    const url = new URL(src)
    expect(url.pathname).toContain('/assets/mux-asset-99')
    const raw = url.searchParams.get('createPluginView')
    expect(raw).toBeTruthy()
    const parsed = decodeJsonParams(raw!) as {
      pickerPersistenceKey?: string
      disableNavigation?: boolean
    }
    expect(parsed.pickerPersistenceKey).toBe(expectedPickerKey)
    expect(parsed.disableNavigation).toBe(true)
  })

  test('UploadAssetsDialog scales iframe progress fractions to the uploader contract', async () => {
    const {UploadAssetsDialog} = await import('../shared/UploadAssetDialog')
    const client = createMockSanityClient() as any as SanityClient
    const updateFile = vi.fn()
    const uploader = {
      upload: vi.fn(),
      abort: noop,
      updateFile,
      subscribe: () => noop,
      getFiles: () => [],
      reset: noop,
    } as any

    await renderWithStudioTree(
      client,
      {projectId: 'p1', dataset: 'd1', name: 'ws1'},
      <UploadAssetsDialog open onClose={noop} onSelect={noop} uploader={uploader} />,
    )

    const iframe = document.querySelector<HTMLIFrameElement>('iframe')
    expect(iframe?.contentWindow).toBeTruthy()

    // The plugin's postMessage protocol reports progress as 0-1 fractions;
    // `AssetSourceUploadFile.progress` is documented 0-100 (BUGBOT 433772fc:
    // the pass-through PickerModeUploader no longer rescales on emit).
    const dispatch = (files: {id: string; status: string; progress: number}[]) =>
      window.dispatchEvent(
        new MessageEvent('message', {
          data: {type: 'uploadProgress', files},
          source: iframe!.contentWindow,
        }),
      )

    dispatch([{id: 'file-1', status: 'uploading', progress: 0.5}])
    expect(updateFile).toHaveBeenCalledWith('file-1', {
      status: 'uploading',
      progress: 50,
      error: undefined,
    })

    // Terminal statuses are held back for the uploadResponse flush; only the
    // (scaled) progress is written immediately.
    dispatch([{id: 'file-1', status: 'complete', progress: 1}])
    expect(updateFile).toHaveBeenCalledWith('file-1', {progress: 100})
  })
})
