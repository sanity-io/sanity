import {type AssetSource, type AssetSourceComponentProps} from '@sanity/types'
import noop from 'lodash-es/noop.js'
import {beforeEach, describe, expect, test, vi} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {testHelpers} from '../../../../../../test/browser/testHelpers'
import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {FederatedAssetSourceDialog} from '../FederatedAssetSourceDialog'
import {loadFederatedAssetSourceModule} from '../loadModule'
import {type FederatedAssetSourceView, type FederatedAssetSourceViewProps} from '../types'
import {PickerModeUploader} from '../uploader'

vi.mock('../loadModule', () => ({
  loadFederatedAssetSourceModule: vi.fn(),
}))

const VIEW: FederatedAssetSourceView = {
  applicationId: 'stock-app',
  applicationName: 'stock-photos',
  applicationTitle: 'Stock Photos',
  name: 'stock',
  title: 'Stock photos',
  remote: {name: 'stock-app', entry: 'https://stock.example/mf-manifest.json'},
  moduleId: 'stock-app/views/stock/asset_source',
  interface: {
    id: 'stock-app-stock',
    surface: 'asset_source',
    name: 'stock',
    title: 'Stock photos',
    version: '1',
    moduleId: 'views/stock',
    metadata: null,
    entry: 'https://stock.example',
    application: {
      id: 'stock-app',
      type: 'coreApp',
      isLocal: false,
      name: 'stock-photos',
      title: 'Stock Photos',
      reference: '',
      icon: null,
      isSingleton: false,
      visibility: 'default',
      externalUrl: null,
      createdAt: '',
      updatedAt: '',
      slug: null,
      organizationId: 'org-1',
    },
  },
}

const ASSET_SOURCE: AssetSource = {
  name: 'stock-app:stock',
  // oxlint-disable-next-line no-deprecated -- mirrors createFederatedAssetSource: a runtime title from the deployment record, no i18n key exists
  title: 'Stock photos',
  component: () => null,
}

const SOURCE_PROPS: AssetSourceComponentProps = {
  action: 'select',
  assetSource: ASSET_SOURCE,
  assetType: 'image',
  accept: 'image/*',
  selectionType: 'single',
  selectedAssets: [],
  onClose: noop,
  onSelect: noop,
}

function DialogHarness(props: {onClose?: () => void}) {
  return (
    <TestWrapper schemaTypes={[]}>
      <FederatedAssetSourceDialog
        sourceProps={{...SOURCE_PROPS, onClose: props.onClose ?? noop}}
        view={VIEW}
      />
    </TestWrapper>
  )
}

/** A view that renders a single button. */
function mockView() {
  vi.mocked(loadFederatedAssetSourceModule).mockResolvedValue({
    version: 1,
    render: (rootElement) => {
      const button = document.createElement('button')
      button.textContent = 'View button'
      rootElement.replaceChildren(button)
      return {dispose: noop}
    },
  })
}

const afterDispatch = () => new Promise((resolve) => setTimeout(resolve, 50))

// Focused directly: WebKit does not focus a button on click.
function focusViewButton() {
  ;(page.getByText('View button').element() as HTMLElement).focus()
}

beforeEach(() => {
  vi.mocked(loadFederatedAssetSourceModule).mockReset()
})

/**
 * Visual coverage for the full-surface dialog hosting a brokered view: the
 * dialog chrome (header from the view title, body border, surface fill) with
 * a mounted view, and the inline unavailable state a broken remote degrades
 * to when no `onUnavailable` recovery is provided. The view module is mocked
 * at the `loadModule` seam — the real federation runtime needs a live remote.
 */
describe('FederatedAssetSourceDialog', () => {
  test('mounts the brokered view inside the full-surface dialog', async () => {
    const {settleChromaticEndState} = testHelpers()
    vi.mocked(loadFederatedAssetSourceModule).mockResolvedValue({
      version: 1,
      render: (rootElement) => {
        rootElement.textContent = 'Brokered view content'
        return {dispose: noop}
      },
    })

    void render(<DialogHarness />)

    await expect.element(page.getByTestId('federated-asset-source-dialog')).toBeVisible()
    await expect.element(page.getByText('Stock photos')).toBeVisible()
    await expect.element(page.getByText('Brokered view content')).toBeVisible()
    await settleChromaticEndState()
  })

  test('shows the inline unavailable copy when the remote fails to load', async () => {
    const {settleChromaticEndState} = testHelpers()
    // FederatedViewMount warns on every failure by design; keep the test
    // output clean without asserting on the logging.
    vi.spyOn(console, 'warn').mockImplementation(noop)
    vi.mocked(loadFederatedAssetSourceModule).mockRejectedValue(
      new Error('remote entry unreachable'),
    )

    void render(<DialogHarness />)

    await expect.element(page.getByTestId('federated-asset-source-dialog')).toBeVisible()
    await expect
      .element(page.getByText('This asset source failed to load. Close the dialog and try again.'))
      .toBeVisible()
    await settleChromaticEndState()
  })

  test('leaves the layout of Cards inside the view alone', async () => {
    vi.mocked(loadFederatedAssetSourceModule).mockResolvedValue({
      version: 1,
      render: (rootElement) => {
        const column = document.createElement('div')
        column.style.cssText = 'display: flex; flex-direction: column; height: 600px'
        const header = document.createElement('div')
        header.dataset.ui = 'Card'
        header.dataset.testid = 'view-header'
        header.style.minHeight = '40px'
        header.textContent = 'View header'
        const body = document.createElement('div')
        body.style.flex = '1'
        column.replaceChildren(header, body)
        rootElement.replaceChildren(column)
        return {dispose: noop}
      },
    })

    void render(<DialogHarness />)

    await expect.element(page.getByText('View header')).toBeVisible()
    const header = page.getByTestId('view-header').element()
    expect(header.getBoundingClientRect().height).toBeLessThan(60)
  })

  describe('closing', () => {
    test('leaves Escape to the view', async () => {
      mockView()
      const onClose = vi.fn()
      void render(<DialogHarness onClose={onClose} />)
      await expect.element(page.getByText('View button')).toBeVisible()

      focusViewButton()
      await userEvent.keyboard('{Escape}')
      await afterDispatch()

      expect(onClose).not.toHaveBeenCalled()
    })

    test('closes from the close button', async () => {
      mockView()
      const onClose = vi.fn()
      void render(<DialogHarness onClose={onClose} />)

      await userEvent.click(page.getByRole('button', {name: 'Close dialog'}))

      expect(onClose).toHaveBeenCalledTimes(1)
    })
  })

  describe('upload mode', () => {
    /** A view that records its props and every root element it is mounted into. */
    function mockUploadView() {
      const mounted = {
        roots: new Set<HTMLElement>(),
        disposed: 0,
        props: undefined as FederatedAssetSourceViewProps | undefined,
      }
      vi.mocked(loadFederatedAssetSourceModule).mockResolvedValue({
        version: 1,
        render: (rootElement, props) => {
          mounted.props = props
          if (!mounted.roots.has(rootElement)) {
            mounted.roots.add(rootElement)
            rootElement.textContent = 'Upload view'
          }
          return {
            dispose: () => {
              mounted.disposed += 1
            },
          }
        },
      })
      return mounted
    }

    function UploadHarness(props: {uploader: PickerModeUploader}) {
      return (
        <TestWrapper schemaTypes={[]}>
          <FederatedAssetSourceDialog
            sourceProps={{...SOURCE_PROPS, action: 'upload', uploader: props.uploader}}
            view={VIEW}
          />
        </TestWrapper>
      )
    }

    test('shows the headless mount in the dialog on request, without remounting the view', async () => {
      const mounted = mockUploadView()
      const uploader = new PickerModeUploader()
      uploader.upload([new File(['pixels'], 'a.png', {type: 'image/png'})])
      void render(<UploadHarness uploader={uploader} />)

      await expect.poll(() => mounted.props?.onRequestPresentation).toBeTypeOf('function')
      await expect.element(page.getByText('Upload view')).not.toBeVisible()
      expect(page.getByTestId('federated-asset-source-dialog').query()).toBeNull()

      mounted.props!.onRequestPresentation!('dialog')

      await expect.element(page.getByTestId('federated-asset-source-dialog')).toBeVisible()
      await expect.element(page.getByText('Upload view')).toBeVisible()
      expect(mounted.roots.size).toBe(1)
      expect(mounted.disposed).toBe(0)
    })

    test('closing the dialog aborts the pending files and hides the view again', async () => {
      const mounted = mockUploadView()
      const uploader = new PickerModeUploader()
      const [uploading, pending] = uploader.upload([
        new File(['pixels'], 'a.png', {type: 'image/png'}),
        new File(['pixels'], 'b.png', {type: 'image/png'}),
      ])
      uploader.updateFile(uploading.id, {status: 'uploading'})
      void render(<UploadHarness uploader={uploader} />)

      await expect.poll(() => mounted.props?.onRequestPresentation).toBeTypeOf('function')
      mounted.props!.onRequestPresentation!('dialog')
      await userEvent.click(page.getByRole('button', {name: 'Close dialog'}))

      expect(pending.status).toBe('aborted')
      expect(uploading.status).toBe('uploading')
      await expect
        .element(page.getByTestId('federated-asset-source-dialog'))
        .not.toBeInTheDocument()
      await expect.element(page.getByText('Upload view')).not.toBeVisible()
      expect(mounted.disposed).toBe(0)
    })
  })
})
