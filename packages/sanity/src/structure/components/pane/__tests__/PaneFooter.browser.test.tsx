import {Text} from 'ui5'
import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {page} from 'vitest/browser'

import {testHelpers} from '../../../../../test/browser/testHelpers'
import {TestWrapper} from '../../../../../test/browser/TestWrapper'
import {Root, RootCard} from '../PaneFooter.styles'

describe('PaneFooter on narrow viewports', () => {
  it('stays pinned to the viewport while its containing pane scrolls', async () => {
    await page.viewport(390, 664)
    await render(
      <TestWrapper schemaTypes={[]} plugins={[]}>
        <div data-testid="scroll-frame" style={{height: '100vh', overflow: 'auto'}}>
          <div style={{display: 'flex', flexDirection: 'column', height: '100vh'}}>
            <div style={{flex: 1}} />
            <Root data-sanity-document-footer="" data-testid="pane-footer">
              <RootCard tone="inherit">
                <Text>Document footer</Text>
              </RootCard>
            </Root>
          </div>
          <div style={{height: '100vh'}} />
        </div>
      </TestWrapper>,
    )

    await expect.element(page.getByTestId('pane-footer')).toBeVisible()

    const scrollFrame = window.document.querySelector<HTMLElement>('[data-testid="scroll-frame"]')!
    const footer = window.document.querySelector<HTMLElement>('[data-testid="pane-footer"]')!
    const initialRect = footer.getBoundingClientRect()

    expect(initialRect.bottom).toBe(window.innerHeight)
    expect(initialRect.left).toBe(0)
    expect(initialRect.right).toBe(window.innerWidth)

    scrollFrame.scrollTop = 100

    await expect.poll(() => footer.getBoundingClientRect().bottom).toBe(initialRect.bottom)
    await testHelpers().settleChromaticEndState()
  })
})
