import {configure} from '@chromatic-com/vitest'
import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {page} from 'vitest/browser'

import {TestWrapper} from '../../../../test/browser/TestWrapper'
import {menuOverflowScroller} from '../menuOverflow.css'

// The fades are measured, not compared visually
configure({disableAutoSnapshot: true})

function List({rows}: {rows: number}) {
  return (
    <TestWrapper schemaTypes={[]}>
      <div
        className={menuOverflowScroller}
        data-testid="list"
        style={{display: 'flex', flexDirection: 'column', overflowY: 'auto'}}
      >
        {Array.from({length: rows}, (_, index) => (
          <div key={index} style={{flexShrink: 0, height: 36}}>
            Row {index + 1}
          </div>
        ))}
      </div>
    </TestWrapper>
  )
}

async function renderList(rows: number) {
  void render(<List rows={rows} />)
  const list = page.getByTestId('list')
  await expect.element(list).toBeVisible()
  return list.element() as HTMLElement
}

function fades(list: HTMLElement) {
  return {
    top: Number(getComputedStyle(list, '::before').opacity),
    bottom: Number(getComputedStyle(list, '::after').opacity),
  }
}

async function scrollTo(list: HTMLElement, top: number) {
  list.scrollTop = top
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
}

describe('menuOverflowScroller', () => {
  it('stops the list at 400px', async () => {
    const list = await renderList(30)
    expect(list.clientHeight).toBe(400)
  })

  it('fades the edges that have rows beyond them', async () => {
    const list = await renderList(30)
    const end = list.scrollHeight - list.clientHeight

    await scrollTo(list, 0)
    expect(fades(list)).toEqual({top: 0, bottom: 1})

    await scrollTo(list, 200)
    expect(fades(list)).toEqual({top: 1, bottom: 1})

    await scrollTo(list, end)
    expect(fades(list)).toEqual({top: 1, bottom: 0})
  })

  it('fades no edge of a list that fits', async () => {
    const list = await renderList(3)
    expect(list.scrollHeight).toBe(list.clientHeight)
    expect(fades(list)).toEqual({top: 0, bottom: 0})
  })
})
