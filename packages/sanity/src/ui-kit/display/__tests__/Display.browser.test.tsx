import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {Breadcrumbs, Spinner} from '..'
import {LayerProvider} from '../../layer'
import {KitProvider} from '../../theme'

describe('Breadcrumbs collapsed items', () => {
  it('constrains a long collapsed trail to the viewport and scrolls it', async () => {
    const links = Array.from({length: 120}, (_, index) => (
      <a href={`/${index}`} key={index}>
        Item {index}
      </a>
    ))
    await render(
      <KitProvider scheme="light">
        <LayerProvider>
          <div style={{paddingTop: 300}}>
            <Breadcrumbs maxLength={3}>{links}</Breadcrumbs>
          </div>
        </LayerProvider>
      </KitProvider>,
    )

    // The expand button of the lazily loaded popover replaces a placeholder that cannot be clicked
    await expect.poll(() => document.querySelector('[data-ui="BreadcrumbsExpand"]')).not.toBeNull()
    await userEvent.click(page.getByRole('button', {name: '…'}))
    const popup = () => document.querySelector<HTMLElement>('[data-ui="BreadcrumbsPopup"]')!
    await expect.poll(() => popup()?.getBoundingClientRect().height ?? 0).toBeGreaterThan(0)

    const list = popup().querySelector<HTMLElement>('ol')!
    expect(popup().getBoundingClientRect().height).toBeLessThanOrEqual(window.innerHeight)
    expect(getComputedStyle(list).overflowY).toBe('auto')
    expect(list.scrollHeight).toBeGreaterThan(list.clientHeight)

    list.scrollTop = list.scrollHeight
    const last = [...list.querySelectorAll('a')].at(-1)!
    expect(last.textContent).toBe('Item 118')
    await expect
      .poll(() => last.getBoundingClientRect().bottom)
      .toBeLessThanOrEqual(list.getBoundingClientRect().bottom + 1)
  })
})

describe('Spinner', () => {
  it('slows down under prefers-reduced-motion', async () => {
    await render(<Spinner />)
    const spinner = document.querySelector('[data-ui="Spinner"]')!
    const className = [...spinner.classList][0]

    const reducedMotionRules: CSSStyleRule[] = []
    for (const sheet of document.styleSheets) {
      for (const rule of sheet.cssRules) {
        if (
          !(rule instanceof CSSMediaRule) ||
          !rule.conditionText.includes('prefers-reduced-motion')
        ) {
          continue
        }
        for (const inner of rule.cssRules) {
          if (inner instanceof CSSStyleRule && spinner.matches(inner.selectorText)) {
            reducedMotionRules.push(inner)
          }
        }
      }
    }

    expect(className).toBeTruthy()
    expect(reducedMotionRules.map((rule) => rule.style.animationDuration)).toContain('1.5s')
    expect(getComputedStyle(spinner).animationDuration).toBe('0.5s')
  })
})
