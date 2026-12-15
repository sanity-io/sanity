import {LayerProvider as V4LayerProvider, ThemeProvider} from '@sanity/ui'
import {Popover} from '@sanity/ui/popover'
import {buildTheme} from '@sanity/ui/theme'
import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {page} from 'vitest/browser'

import {Dialog} from '..'
import {KitProvider} from '../../theme'

const theme = buildTheme()

describe('a @sanity/ui v4 Popover in a kit Dialog', () => {
  it('stacks above the dialog and what is on top of the dialog', async () => {
    await render(
      <ThemeProvider theme={theme}>
        <V4LayerProvider>
          <KitProvider>
            <Dialog header="Dialog" id="dialog" width={1} zOffset={20000}>
              <div style={{padding: 20}}>
                <Popover
                  content={<div>Popover of a custom input</div>}
                  data-testid="popover"
                  open
                  referenceElement={document.body}
                />
              </div>
            </Dialog>
          </KitProvider>
        </V4LayerProvider>
      </ThemeProvider>,
    )

    await expect.element(page.getByTestId('popover')).toBeVisible()
    const dialog = document.querySelector('[data-ui="Dialog"]')
    expect(dialog).not.toBeNull()
    const dialogZ = Number(getComputedStyle(dialog!).zIndex)
    expect(dialogZ).toBeGreaterThanOrEqual(20000)
    expect(Number(getComputedStyle(page.getByTestId('popover').element()).zIndex)).toBeGreaterThan(
      dialogZ,
    )
  })
})
