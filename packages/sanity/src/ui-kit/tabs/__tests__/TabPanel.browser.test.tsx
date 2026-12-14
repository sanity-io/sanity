import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'

import {Card, Flex} from '../../layout'
import {KitProvider} from '../../theme'
import {TabPanel} from '../TabPanel'

function heightOf(testId: string): number {
  const element = document.querySelector(`[data-testid="${testId}"]`)
  if (!element) throw new Error(`No element "${testId}"`)
  return Math.round(element.getBoundingClientRect().height)
}

describe('TabPanel in a column that is too short for it', () => {
  it('shrinks below its content to fit the column, as the `Box` it is in @sanity/ui', async () => {
    await render(
      <KitProvider>
        <div style={{display: 'flex', flexDirection: 'column', height: 600}}>
          <Flex data-testid="column" flexDirection="column" height="100%">
            <Card data-testid="header" paddingBottom={1}>
              <div style={{height: 60}} />
            </Card>
            <TabPanel aria-labelledby="tab" data-testid="panel" height="fill" id="panel">
              <div style={{height: 2000}} />
            </TabPanel>
          </Flex>
        </div>
      </KitProvider>,
    )

    // `height: 100%` plus the header is more than the column: the panel gives up the difference
    // (a panel that cannot shrink leaves the header to take all of it), and nothing overflows
    expect(heightOf('panel')).toBeLessThan(600)
    expect(heightOf('panel')).toBeGreaterThan(500)
    expect(heightOf('header') + heightOf('panel')).toBeLessThanOrEqual(heightOf('column'))
    expect(getComputedStyle(document.querySelector('[data-testid="panel"]')!).minHeight).toBe('0px')
  })
})
