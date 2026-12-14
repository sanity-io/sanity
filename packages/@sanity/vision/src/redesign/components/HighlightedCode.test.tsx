import {cleanup, render, screen, waitFor} from '@testing-library/react'
import {KitRoot} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy'
import {afterEach, describe, expect, it, vi} from 'vitest'

import {HighlightedCode, type HighlightedCodeLanguage} from './HighlightedCode'

// The kit reads media queries, which jsdom does not implement
vi.stubGlobal(
  'matchMedia',
  vi.fn((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
)

function renderHighlighted(
  code: string,
  language: HighlightedCodeLanguage,
  scheme: 'light' | 'dark' = 'light',
) {
  return render(
    <KitRoot scheme={scheme}>
      <HighlightedCode code={code} data-testid="highlighted-code" language={language} size={1} />
    </KitRoot>,
  )
}

describe('HighlightedCode', () => {
  afterEach(() => cleanup())

  it('renders plain code immediately and highlights asynchronously without altering text', async () => {
    const code = 'export type Author = {\n  _id: string\n  count: number\n}'
    renderHighlighted(code, 'typescript')

    const pre = screen.getByTestId('highlighted-code')
    expect(pre.tagName).toBe('PRE')
    expect(pre.getAttribute('data-language')).toBe('typescript')
    expect(pre.textContent).toBe(code)

    await waitFor(() => {
      const spans = pre.querySelectorAll('span')
      expect(spans.length).toBeGreaterThan(0)
    })

    expect(pre.textContent).toBe(code)
    const colors = [...pre.querySelectorAll('span')].map((span) => span.style.color)
    expect(colors).toContain('var(--vision-syntax-keyword)')
    expect(colors).toContain('var(--vision-syntax-number)')
  })

  it.each<[HighlightedCodeLanguage, string, string]>([
    ['groq', '*[_type == "author" && count(posts) > 0]', 'var(--vision-syntax-string)'],
    [
      'typescript',
      'export const Schema = z.object({id: z.string()})',
      'var(--vision-syntax-keyword)',
    ],
    ['javascript', 'const greeting = "hello"', 'var(--vision-syntax-keyword)'],
    ['jsx', 'export const App = () => <div className="x">hi</div>', 'var(--vision-syntax-keyword)'],
    ['json', '{"_id": "abc", "count": 42, "active": true}', 'var(--vision-syntax-boolean)'],
    [
      'bash',
      'curl "https://example.api.sanity.io" -H "Authorization: Bearer $TOKEN"',
      'var(--vision-syntax-string)',
    ],
  ])(
    'highlights %s with Vision syntax custom properties',
    async (language, code, expectedColor) => {
      renderHighlighted(code, language)

      const pre = screen.getByTestId('highlighted-code')
      await waitFor(() => {
        const colors = [...pre.querySelectorAll('span')].map((span) => span.style.color)
        expect(colors).toContain(expectedColor)
      })
      expect(pre.textContent).toBe(code)
    },
  )

  // The theme's colors are `light-dark()` custom properties, so one value serves both schemes and
  // the browser picks the half by `color-scheme`
  it('sets Vision syntax custom properties to the theme colors of both schemes', () => {
    const {unmount} = renderHighlighted('const x = 1', 'typescript', 'light')
    const lightPre = screen.getByTestId('highlighted-code')
    const lightKeyword = lightPre.style.getPropertyValue('--vision-syntax-keyword')
    expect(lightKeyword).toBeTruthy()
    unmount()

    renderHighlighted('const x = 1', 'typescript', 'dark')
    const darkPre = screen.getByTestId('highlighted-code')
    const darkKeyword = darkPre.style.getPropertyValue('--vision-syntax-keyword')
    expect(darkKeyword).toBeTruthy()
    expect(darkKeyword).toBe(lightKeyword)
    expect(darkKeyword).toMatch(/^var\(--sanity-color-syntax-/)
  })
})
