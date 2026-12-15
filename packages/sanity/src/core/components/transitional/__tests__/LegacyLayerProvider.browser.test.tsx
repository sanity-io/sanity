import {LayerProvider as V4LayerProvider, ThemeProvider} from '@sanity/ui'
import {Popover} from '@sanity/ui/popover'
import {buildTheme} from '@sanity/ui/theme'
import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {page} from 'vitest/browser'

import {KitProvider, LayerProvider, useLayer} from '../../../../ui-kit'
import {LegacyLayerProvider} from '../LegacyLayerProvider'

const theme = buildTheme()

function PaneLayer() {
  const {zIndex} = useLayer()
  return <div data-testid="pane" data-z={zIndex} />
}

function zIndexOf(testId: string): number {
  return Number(getComputedStyle(page.getByTestId(testId).element()).zIndex)
}

describe('LegacyLayerProvider', () => {
  it('stacks a @sanity/ui v4 popover in a pane above the pane', async () => {
    await render(
      <ThemeProvider theme={theme}>
        <V4LayerProvider>
          <KitProvider>
            <LayerProvider>
              <LegacyLayerProvider zOffset="paneFooter">
                <PaneLayer />
                <Popover
                  content={<div>Popover of a custom input</div>}
                  data-testid="popover"
                  open
                  referenceElement={document.body}
                />
              </LegacyLayerProvider>
            </LayerProvider>
          </KitProvider>
        </V4LayerProvider>
      </ThemeProvider>,
    )

    await expect.element(page.getByTestId('popover')).toBeVisible()
    const pane = Number(page.getByTestId('pane').element().getAttribute('data-z'))
    // The footer of a pane is a large offset at this viewport: a popover at the z-index of the v4
    // root would be under it
    expect(pane).toBeGreaterThan(1000)
    expect(zIndexOf('popover')).toBeGreaterThan(pane)
  })
})
