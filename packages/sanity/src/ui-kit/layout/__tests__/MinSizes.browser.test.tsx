import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'

import {KitProvider} from '../../theme'
import {Box} from '../Box/Box'
import {Card} from '../Card/Card'
import {Container} from '../Container/Container'
import {Flex} from '../Flex/Flex'
import {Grid} from '../Grid/Grid'
import {Inline} from '../Inline/Inline'
import {Stack} from '../Stack/Stack'

/**
 * `@sanity/ui` v4 sets `min-width: 0` and `min-height: 0` on `Box` and on everything built on it
 * (`Flex`, `Grid`, `Stack`, `Inline`, `Container`, `Card`, `TabPanel`), and `ui5` on `Box`, `Flex`
 * and `Grid`: a flex or grid item made of them may shrink below its content.
 */
describe('the layout primitives', () => {
  it('may shrink below their content in a flex column or row', async () => {
    await render(
      <KitProvider>
        <Box data-testid="box" />
        <Card data-testid="card" />
        <Container data-testid="container" />
        <Flex data-testid="flex" />
        <Grid data-testid="grid" />
        <Inline data-testid="inline" />
        <Stack data-testid="stack" />
      </KitProvider>,
    )

    for (const id of ['box', 'card', 'container', 'flex', 'grid', 'inline', 'stack']) {
      const style = getComputedStyle(document.querySelector(`[data-testid="${id}"]`)!)
      expect([id, style.minHeight, style.minWidth]).toEqual([id, '0px', '0px'])
    }
  })

  it('keep a column of them from squashing a header when the content is taller than the column', async () => {
    await render(
      <KitProvider>
        <div style={{display: 'flex', flexDirection: 'column', height: 300}}>
          <Flex data-testid="column" flexDirection="column" height="100%">
            <Card data-testid="header" flex="none" padding={2}>
              <div style={{height: 40}} />
            </Card>
            <Box data-testid="body" height="fill">
              <div style={{height: 2000}} />
            </Box>
          </Flex>
        </div>
      </KitProvider>,
    )

    const header = document.querySelector('[data-testid="header"]')!.getBoundingClientRect()
    expect(Math.round(header.height)).toBe(56)
  })
})
