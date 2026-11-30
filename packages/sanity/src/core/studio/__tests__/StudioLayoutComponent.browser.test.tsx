import noop from 'lodash-es/noop.js'
import type {PluginOptions} from 'sanity'
import {route, RouterProvider} from 'sanity/router'
import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {TestWrapper} from '../../../../test/browser/TestWrapper'
import {StudioLayoutComponent} from '../StudioLayoutComponent'

// The default navbar needs most of the studio's stores; the tool area below it is under test
function TestNavbar() {
  return <div data-testid="navbar" style={{flexShrink: 0, height: 49}} />
}

function TallTool() {
  return <div data-testid="tall-tool" style={{height: 2000}} />
}

const plugins: PluginOptions[] = [{name: 'test-navbar', studio: {components: {navbar: TestNavbar}}}]

const workspaceOptions = {
  tasks: {enabled: false},
  tools: [{name: 'tall', title: 'Tall', component: TallTool}],
}

const router = route.create('/', [route.create('/:tool')])

describe('StudioLayoutComponent', () => {
  // An embedding page (sanity-astro) can clip the studio with `overflow: hidden`. Without the
  // Tasks plugin's layout around the tool, the studio's own tool frame has to scroll it
  it('scrolls a tool taller than the studio inside a clipped container', async () => {
    await page.viewport(390, 664)
    await render(
      <TestWrapper schemaTypes={[]} plugins={plugins} workspaceOptions={workspaceOptions}>
        <RouterProvider router={router} state={{tool: 'tall'}} onNavigate={noop}>
          <div
            data-testid="embedding-page"
            style={{display: 'flex', height: 400, overflow: 'hidden'}}
          >
            <div style={{flex: 1, minWidth: 0}}>
              <StudioLayoutComponent />
            </div>
          </div>
        </RouterProvider>
      </TestWrapper>,
    )

    const tool = page.getByTestId('tall-tool')
    await expect.element(tool).toBeInTheDocument()
    const embeddingPage = page.getByTestId('embedding-page').element()
    const toolTop = tool.element().getBoundingClientRect().top

    await userEvent.wheel(tool, {delta: {y: 1000}})

    await expect.poll(() => tool.element().getBoundingClientRect().top).toBe(toolTop - 1000)
    expect(embeddingPage.scrollTop).toBe(0)
    expect(page.getByTestId('navbar').element().getBoundingClientRect().top).toBe(
      embeddingPage.getBoundingClientRect().top,
    )
  })
})
