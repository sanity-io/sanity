import {useState} from 'react'
import {describe, expect, it, vi} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {Dialog} from '..'

/**
 * `@sanity/ui` v4 hands Escape to the top layer only. Dialogs of the studio stack as children of
 * each other, or as siblings (two `Dialog`s of one parent, as the document pane opens them).
 */
describe('Escape with more than one dialog', () => {
  it('closes only the dialog on top when one is rendered inside the other', async () => {
    const onCloseOuter = vi.fn()
    const onCloseInner = vi.fn()
    function Host() {
      const [innerOpen, setInnerOpen] = useState(true)
      return (
        <div data-scheme="light">
          <Dialog header="Outer" id="outer" onClose={onCloseOuter}>
            <button data-testid="outer-button" type="button">
              Outer
            </button>
            {innerOpen ? (
              <Dialog
                header="Inner"
                id="inner"
                onClose={() => {
                  onCloseInner()
                  setInnerOpen(false)
                }}
              >
                <button data-testid="inner-button" type="button">
                  Inner
                </button>
              </Dialog>
            ) : null}
          </Dialog>
        </div>
      )
    }
    await render(<Host />)
    await expect.element(page.getByTestId('inner-button')).toBeVisible()
    await expect
      .poll(() =>
        document.querySelector('[data-ui="Dialog"][id="inner"]')?.contains(document.activeElement),
      )
      .toBe(true)

    await userEvent.keyboard('{Escape}')
    expect(onCloseInner).toHaveBeenCalledTimes(1)
    expect(onCloseOuter).not.toHaveBeenCalled()

    await expect.poll(() => document.querySelector('[data-ui="Dialog"][id="inner"]')).toBeNull()
    await userEvent.keyboard('{Escape}')
    expect(onCloseOuter).toHaveBeenCalledTimes(1)
    expect(onCloseInner).toHaveBeenCalledTimes(1)
  })

  it('closes only the dialog on top when they are siblings, the second opened from the first', async () => {
    const onCloseFirst = vi.fn()
    const onCloseSecond = vi.fn()
    function Host() {
      const [secondOpen, setSecondOpen] = useState(false)
      return (
        <div data-scheme="light">
          <Dialog header="First" id="first" onClose={onCloseFirst}>
            <button data-testid="open-second" onClick={() => setSecondOpen(true)} type="button">
              Open
            </button>
          </Dialog>
          {secondOpen ? (
            <Dialog
              header="Second"
              id="second"
              onClose={() => {
                onCloseSecond()
                setSecondOpen(false)
              }}
            >
              <button data-testid="second-button" type="button">
                Second
              </button>
            </Dialog>
          ) : null}
        </div>
      )
    }
    await render(<Host />)
    await expect
      .poll(() =>
        document.querySelector('[data-ui="Dialog"][id="first"]')?.contains(document.activeElement),
      )
      .toBe(true)
    await userEvent.click(page.getByTestId('open-second'))
    await expect.element(page.getByTestId('second-button')).toBeVisible()
    // Focus is moved into the dialog on top as it opens
    await expect
      .poll(() =>
        document.querySelector('[data-ui="Dialog"][id="second"]')?.contains(document.activeElement),
      )
      .toBe(true)

    await userEvent.keyboard('{Escape}')
    expect(onCloseSecond).toHaveBeenCalledTimes(1)
    expect(onCloseFirst).not.toHaveBeenCalled()

    await expect.poll(() => document.querySelector('[data-ui="Dialog"][id="second"]')).toBeNull()
    await expect
      .poll(() =>
        document.querySelector('[data-ui="Dialog"][id="first"]')?.contains(document.activeElement),
      )
      .toBe(true)
    await userEvent.keyboard('{Escape}')
    expect(onCloseFirst).toHaveBeenCalledTimes(1)
  })
})
