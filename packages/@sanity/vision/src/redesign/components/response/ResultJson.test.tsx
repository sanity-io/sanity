import {render} from '@testing-library/react'
import {
  Card,
  KitRoot,
} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy'
import {afterAll, beforeAll, describe, expect, it} from 'vitest'

import {ResultJson} from './ResultJson'

function renderResult() {
  return render(
    <KitRoot>
      <Card>
        <ResultJson id="result" label="Result" value={1} />
      </Card>
    </KitRoot>,
  )
}

describe('ResultJson', () => {
  // jsdom has no text range geometry, which the editor reads to measure the lines it draws
  beforeAll(() => {
    Range.prototype.getClientRects = () => document.createElement('div').getClientRects()
    Range.prototype.getBoundingClientRect = () => new DOMRect()
  })
  afterAll(() => {
    // @ts-expect-error -- removes the stand-ins again, which jsdom does not define
    delete Range.prototype.getClientRects
    // @ts-expect-error -- see above
    delete Range.prototype.getBoundingClientRect
  })

  // The gutters stick to the left while long lines scroll sideways under them, so a transparent
  // background would let the text show through the line numbers
  it('paints its sticky gutters with the card background', () => {
    const {container, unmount} = renderResult()
    const gutters = container.querySelector<HTMLElement>('.cm-gutters')
    expect(gutters).not.toBeNull()
    expect(getComputedStyle(gutters!).position).toBe('sticky')
    // The theme's colors are custom properties that jsdom cannot resolve, so the rule CodeMirror
    // wrote is read instead of the computed color
    const rules = [...document.querySelectorAll('style')]
      .map((style) => style.textContent)
      .join('\n')
    expect(rules).toMatch(/\.cm-gutters\s*\{[^}]*background-color:\s*var\(--sanity-color-/)
    unmount()
  })
})
