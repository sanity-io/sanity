import {javascriptLanguage} from '@codemirror/lang-javascript'
import {bracketMatching, foldCode} from '@codemirror/language'
import {EditorSelection, EditorState} from '@codemirror/state'
import {EditorView, highlightActiveLine, lineNumbers} from '@codemirror/view'
import {afterEach, describe, expect, onTestFinished, test, vi} from 'vitest'

import {redesignEditorTheme, redesignFolding} from './editorTheme'

let view: EditorView | undefined

afterEach(() => {
  view?.destroy()
  view = undefined
})

describe('redesignEditorTheme', () => {
  test('marks the editor while text is selected, so the active line band steps aside', () => {
    view = new EditorView({
      state: EditorState.create({doc: '{\n  "a": 1\n}', extensions: [redesignEditorTheme]}),
      parent: document.body,
    })
    expect(view.dom.classList.contains('cm-vision-hasSelection')).toBe(false)

    view.dispatch({selection: EditorSelection.range(2, 6)})
    expect(view.dom.classList.contains('cm-vision-hasSelection')).toBe(true)

    view.dispatch({selection: EditorSelection.cursor(4)})
    expect(view.dom.classList.contains('cm-vision-hasSelection')).toBe(false)
  })

  test('covers the pixel column left of the sticky gutters in the card background', () => {
    const card = document.createElement('div')
    card.style.setProperty('--card-bg-color', 'rgb(1, 2, 3)')
    document.body.append(card)
    onTestFinished(() => card.remove())
    view = new EditorView({
      state: EditorState.create({
        doc: '{\n  "a": 1\n}',
        extensions: [lineNumbers(), redesignEditorTheme],
      }),
      parent: card,
    })

    const gutters = view.dom.querySelector('.cm-gutters')
    expect(gutters).not.toBeNull()
    const style = getComputedStyle(gutters!)
    expect(style.position).toBe('sticky')
    expect(style.backgroundColor).toBe('rgb(1, 2, 3)')
    expect(style.boxShadow).toMatch(/^rgb\(1, 2, 3\) -1px 0px/)
  })

  test('carries the active line band across the content right border, up to the scrollbar', async () => {
    const card = document.createElement('div')
    card.style.setProperty('--card-code-bg-color', 'rgb(4, 5, 6)')
    card.style.setProperty('--vision-editor-content-border-right-width', '20px')
    document.body.append(card)
    onTestFinished(() => card.remove())
    view = new EditorView({
      state: EditorState.create({
        doc: '{\n\n}',
        selection: EditorSelection.cursor(2),
        extensions: [highlightActiveLine(), redesignEditorTheme],
      }),
      parent: card,
    })
    view.focus()
    await vi.waitFor(() => expect(view?.dom.classList.contains('cm-focused')).toBe(true))

    const activeLine = view.contentDOM.querySelector<HTMLElement>('.cm-activeLine')
    expect(activeLine?.textContent).toBe('')
    const style = getComputedStyle(activeLine!)
    expect(style.backgroundColor).toBe('rgb(4, 5, 6)')
    expect(style.boxShadow).toBe('rgb(4, 5, 6) 20px 0px')

    view.dispatch({selection: EditorSelection.range(0, 3)})
    const selectedLine = view.contentDOM.querySelector<HTMLElement>('.cm-activeLine')
    expect(getComputedStyle(selectedLine!).boxShadow).not.toContain('rgb(4, 5, 6)')
  })

  test('keeps room for three line number digits besides the padding', () => {
    view = new EditorView({
      state: EditorState.create({doc: '1', extensions: [lineNumbers(), redesignEditorTheme]}),
      parent: document.body,
    })

    const rule = themeRules().find(
      (candidate) =>
        candidate.selectorText.includes('.cm-lineNumbers .cm-gutterElement') &&
        candidate.style.padding.includes('1.25rem'),
    )
    expect(rule?.style.minWidth).toBe('3ch')
    expect(rule?.style.boxSizing).toBe('content-box')
  })

  test.each([
    ['matching', '[1]', 'cm-matchingBracket', '--card-muted-fg-color'],
    ['non-matching', '[1}', 'cm-nonmatchingBracket', '--card-badge-critical-fg-color'],
  ])(
    'marks a %s bracket with a faint tint and hairline outline from the card tokens',
    (_label, doc, className, token) => {
      view = new EditorView({
        state: EditorState.create({
          doc,
          selection: EditorSelection.cursor(0),
          extensions: [bracketMatching(), redesignEditorTheme],
        }),
        parent: document.body,
      })
      view.focus()
      expect(view.contentDOM.querySelector(`.${className}`)).not.toBeNull()

      const rule = themeRules().find(
        (candidate) =>
          candidate.selectorText.includes(`.cm-editor.cm-focused .${className}`) &&
          candidate.style.backgroundColor !== '',
      )
      expect(rule).toBeDefined()
      expect(rule?.style.backgroundColor).toContain(`var(${token})`)
      expect(rule?.style.boxShadow).toContain(`var(${token})`)
      expect(rule?.style.color).toBe('')
    },
  )
})

describe('redesignFolding', () => {
  test('draws one chevron for both states, turned on a folded line, with the default titles', () => {
    view = new EditorView({
      state: EditorState.create({
        doc: '{\n  "a": {\n    "b": 1\n  }\n}',
        extensions: [javascriptLanguage, lineNumbers(), redesignFolding, redesignEditorTheme],
      }),
      parent: document.body,
    })
    const markers = () => [...view!.dom.querySelectorAll('.cm-foldGutter .cm-vision-foldMarker')]
    expect(markers().filter((marker) => marker.querySelector('svg'))).toHaveLength(markers().length)
    const open = markers().find((marker) => marker.getAttribute('data-open') === 'true')
    expect(open?.getAttribute('title')).toBe('Fold line')

    view.dispatch({selection: EditorSelection.cursor(view.state.doc.line(2).from)})
    expect(foldCode(view)).toBe(true)
    const folded = markers().find((marker) => marker.getAttribute('data-open') === 'false')
    expect(folded?.getAttribute('title')).toBe('Unfold line')
    expect(view.contentDOM.querySelector('.cm-foldPlaceholder')).not.toBeNull()

    const rotated = themeRules().find((rule) =>
      rule.selectorText.includes('.cm-vision-foldMarker[data-open="false"] svg'),
    )
    expect(rotated?.style.transform).toBe('rotate(-90deg)')
  })
})

function themeRules(): CSSStyleRule[] {
  const sheets = [...document.styleSheets, ...(document.adoptedStyleSheets ?? [])]
  return sheets.flatMap((sheet) =>
    [...sheet.cssRules].filter((rule): rule is CSSStyleRule => rule instanceof CSSStyleRule),
  )
}
