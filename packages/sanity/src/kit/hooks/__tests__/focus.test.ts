import {afterEach, describe, expect, test} from 'vitest'

import {
  attemptFocus,
  focusFirstDescendant,
  focusLastDescendant,
  isFocusable,
  isHTMLElement,
} from '../..'

function mount(html: string): HTMLElement {
  const root = document.createElement('div')
  root.innerHTML = html
  document.body.append(root)
  return root
}

afterEach(() => {
  document.body.innerHTML = ''
})

describe('isHTMLElement', () => {
  test('recognises elements, and nothing else', () => {
    expect(isHTMLElement(document.createElement('div'))).toBe(true)
    expect(isHTMLElement(document.createTextNode('x'))).toBe(false)
    expect(isHTMLElement(null)).toBe(false)
    expect(isHTMLElement({})).toBe(false)
  })
})

describe('isFocusable', () => {
  test('is true for form controls, links with an href and elements with a tabindex', () => {
    const root = mount(
      '<button id="b">b</button><a id="a" href="/x">a</a><a id="plain">x</a>' +
        '<input id="i" /><input id="h" type="hidden" /><div id="t" tabindex="0"></div>' +
        '<div id="n"></div><button id="d" disabled>d</button><select id="s"></select><textarea id="x"></textarea>',
    )
    const focusable = (id: string) => isFocusable(root.querySelector<HTMLElement>(`#${id}`)!)
    expect(['b', 'a', 'i', 't', 's', 'x'].map(focusable)).toEqual(Array(6).fill(true))
    expect(['plain', 'h', 'n', 'd'].map(focusable)).toEqual(Array(4).fill(false))
  })
})

describe('focusing descendants', () => {
  test('focusFirstDescendant focuses the first focusable element in document order', () => {
    const root = mount(
      '<div><span>text</span><div><button id="first">1</button></div><button id="last">2</button></div>',
    )
    expect(focusFirstDescendant(root)).toBe(true)
    expect(document.activeElement?.id).toBe('first')
  })

  test('focusLastDescendant focuses the last one', () => {
    const root = mount(
      '<button id="first">1</button><div><input id="last" /></div><span>text</span>',
    )
    expect(focusLastDescendant(root)).toBe(true)
    expect(document.activeElement?.id).toBe('last')
  })

  test('skips what cannot take focus, and says so when nothing can', () => {
    const root = mount('<button disabled>no</button><input type="hidden" /><div>none</div>')
    expect(focusFirstDescendant(root)).toBe(false)
    expect(focusLastDescendant(root)).toBe(false)
    const withOne = mount('<button disabled>no</button><button id="yes">yes</button>')
    expect(focusFirstDescendant(withOne)).toBe(true)
    expect(document.activeElement?.id).toBe('yes')
  })

  test('attemptFocus reports whether the element has focus afterwards', () => {
    const root = mount('<button id="b">b</button><div id="d"></div>')
    expect(attemptFocus(root.querySelector<HTMLElement>('#b')!)).toBe(true)
    expect(attemptFocus(root.querySelector<HTMLElement>('#d')!)).toBe(false)
  })
})
