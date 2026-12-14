import {defineField, defineType} from '@sanity/types'
import {useState} from 'react'
import {describe, expect, test, vi} from 'vitest'
import {render} from 'vitest-browser-react'
import {page} from 'vitest/browser'

import {TestWrapper} from '../../../../test/browser/TestWrapper'
import {RouterProvider} from '../../../router/RouterProvider'
import {presentationUsEnglishLocaleBundle} from '../../i18n'
import {router} from '../../router'
import {DocumentListPane} from '../DocumentListPane'

vi.mock('../../usePresentationTool', () => ({
  usePresentationTool: () => ({devMode: false}),
}))

const pageType = defineType({
  name: 'page',
  type: 'document',
  title: 'Page',
  fields: [defineField({name: 'title', type: 'string'})],
})

const WIDE_PANE = 900

/** The list next to the preview iframe, as Presentation lays them out. */
function Harness() {
  const [refs, setRefs] = useState<{_id: string; _type: string}[]>([])

  return (
    <TestWrapper schemaTypes={[pageType]} i18nBundles={[presentationUsEnglishLocaleBundle]}>
      <RouterProvider router={router} state={{}} onNavigate={() => {}}>
        <button type="button" onClick={() => setRefs([{_id: 'page-a', _type: 'page'}])}>
          add ref
        </button>
        <div data-testid="list-host" style={{width: WIDE_PANE, height: 400}}>
          <DocumentListPane
            onEditReference={() => {}}
            onStructureParams={() => {}}
            refs={refs}
            searchParams={{}}
            visualOrderPublishedIds={[]}
          />
        </div>
        <iframe title="preview" data-testid="preview-frame" srcDoc="<p>preview</p>" />
      </RouterProvider>
    </TestWrapper>
  )
}

describe('presentation document list pane', () => {
  test('is not capped to the structure default width and survives list updates without reloading the preview', async () => {
    void render(<Harness />)

    const host = page.getByTestId('list-host')
    await expect.element(host).toBeInTheDocument()
    const hostElement = host.element() as HTMLElement
    const pane = await vi.waitUntil(() =>
      hostElement.querySelector<HTMLElement>('[data-testid="pane"]'),
    )

    // Inline, so no class can lose to it: the pane carries no width cap of its own.
    expect(pane.style.maxWidth).toBe('')
    expect(pane.getBoundingClientRect().width).toBeCloseTo(
      hostElement.getBoundingClientRect().width,
      0,
    )
    expect(pane.getBoundingClientRect().width).toBeGreaterThan(350)

    const frame = page.getByTestId('preview-frame').element()
    await page.getByRole('button', {name: 'add ref'}).click()

    expect(page.getByTestId('preview-frame').element()).toBe(frame)
    expect(frame.isConnected).toBe(true)
    expect(hostElement.querySelector('[data-testid="pane"]')).toBe(pane)
    expect(pane.getBoundingClientRect().width).toBeGreaterThan(350)
  })
})
