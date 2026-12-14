import {
  LayerProvider as LegacyLayerProvider,
  ThemeProvider,
  useLayer as useLegacyLayer,
} from '@sanity/ui'
import {buildTheme} from '@sanity/ui/theme'
import {type ReactNode} from 'react'
import {describe, expect, it, vi} from 'vitest'
import {render} from 'vitest-browser-react'
import {page} from 'vitest/browser'

import {LayerProvider} from '..'
import {Popover, Tooltip} from '../../overlays'
import {KitProvider} from '../../theme'

const theme = buildTheme()

function LegacyTopLayer() {
  const {isTopLayer} = useLegacyLayer()
  return <output data-testid="legacy-top">{String(isTopLayer)}</output>
}

/** A v4 layer, such as the dialog of a plugin, around kit content, in the layers of the studio root */
function Harness(props: {children: ReactNode}) {
  return (
    <ThemeProvider theme={theme}>
      <KitProvider>
        <LayerProvider>
          <LegacyLayerProvider>
            <LegacyTopLayer />
            {props.children}
          </LegacyLayerProvider>
        </LayerProvider>
      </KitProvider>
    </ThemeProvider>
  )
}

const isTop = () => page.getByTestId('legacy-top').element().textContent

describe('a @sanity/ui v4 layer around kit content', () => {
  it('is still the top layer with a closed kit Tooltip in it', async () => {
    await render(
      <Harness>
        <Tooltip content="Tip" portal>
          <button type="button">Reference</button>
        </Tooltip>
      </Harness>,
    )

    await expect.element(page.getByText('Reference')).toBeVisible()
    await new Promise((resolve) => setTimeout(resolve, 200))
    expect(isTop()).toBe('true')
  })

  it('stops being the top layer while a kit Popover in it is open, and is again when it closes', async () => {
    function Host(props: {open: boolean}) {
      return (
        <Harness>
          <Popover content={<div>Content</div>} open={props.open} portal>
            <button type="button">Reference</button>
          </Popover>
        </Harness>
      )
    }
    const {rerender} = await render(<Host open={false} />)
    await expect.element(page.getByText('Reference')).toBeVisible()
    expect(isTop()).toBe('true')

    await rerender(<Host open />)
    await expect.poll(isTop).toBe('false')

    await rerender(<Host open={false} />)
    await expect.poll(isTop).toBe('true')
  })

  it('does not subscribe to the media queries once for each closed kit Tooltip', async () => {
    const add = vi.spyOn(MediaQueryList.prototype, 'addEventListener')
    function Tooltips(props: {count: number}) {
      return (
        <Harness>
          {Array.from({length: props.count}, (_, index) => (
            <Tooltip content="Tip" key={index} portal>
              <button type="button">Reference {index}</button>
            </Tooltip>
          ))}
        </Harness>
      )
    }

    const few = await render(<Tooltips count={2} />)
    await expect.element(page.getByText('Reference 1')).toBeVisible()
    const withFew = add.mock.calls.length
    await few.unmount()

    add.mockClear()
    await render(<Tooltips count={20} />)
    await expect.element(page.getByText('Reference 19')).toBeVisible()
    const withMany = add.mock.calls.length
    add.mockRestore()

    expect(withMany).toBeLessThanOrEqual(withFew)
  })
})
