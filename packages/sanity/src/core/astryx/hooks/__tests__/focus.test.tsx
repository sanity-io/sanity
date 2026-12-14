import {describe, expect, test} from 'vitest'

import {focusFirstDescendant, focusLastDescendant} from '../focus'
import {rem} from '../rem'

function createContainer(html: string): HTMLElement {
  const container = document.createElement('div')
  container.innerHTML = html
  document.body.appendChild(container)
  return container
}

describe('focusFirstDescendant', () => {
  test('focuses the first focusable element, depth first, and reports it', () => {
    const container = createContainer(
      '<div><span>text</span><p><button id="a">a</button></p></div><button id="b">b</button>',
    )

    expect(focusFirstDescendant(container)).toBe(true)
    expect(document.activeElement?.id).toBe('a')
    container.remove()
  })

  test('skips disabled and hidden controls and elements with no tabindex', () => {
    const container = createContainer(
      '<button disabled>x</button><input type="hidden"><div>plain</div><a>no href</a><input id="target">',
    )

    expect(focusFirstDescendant(container)).toBe(true)
    expect(document.activeElement?.id).toBe('target')
    container.remove()
  })

  test('accepts elements that opt in with tabindex', () => {
    const container = createContainer(
      '<div tabindex="-1" id="t">x</div><div tabindex="0" id="u">y</div>',
    )

    expect(focusFirstDescendant(container)).toBe(true)
    expect(document.activeElement?.id).toBe('u')
    container.remove()
  })

  test('returns false when nothing can take focus', () => {
    const container = createContainer('<div>plain</div><button disabled>x</button>')

    expect(focusFirstDescendant(container)).toBe(false)
    container.remove()
  })
})

describe('focusLastDescendant', () => {
  test('focuses the last focusable element, depth first from the end', () => {
    const container = createContainer(
      '<button id="a">a</button><div><button id="b">b</button><button id="c">c</button></div><span>t</span>',
    )

    expect(focusLastDescendant(container)).toBe(true)
    expect(document.activeElement?.id).toBe('c')
    container.remove()
  })

  test('returns false when nothing can take focus', () => {
    const container = createContainer('<p>nothing</p>')

    expect(focusLastDescendant(container)).toBe(false)
    container.remove()
  })
})

describe('rem', () => {
  test('converts px at 16px to the rem', () => {
    expect(rem(16)).toBe('1rem')
    expect(rem(12)).toBe('0.75rem')
    expect(rem(8)).toBe('0.5rem')
  })

  test('keeps zero unitless', () => {
    expect(rem(0)).toBe(0)
  })
})
