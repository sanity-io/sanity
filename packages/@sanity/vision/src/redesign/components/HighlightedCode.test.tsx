import {cleanup, render, screen, waitFor} from '@testing-library/react'
import {afterEach, describe, expect, it, vi} from 'vitest'

import {VisionTestProvider} from '../../../test/TestProvider'
import {HighlightedCode, type HighlightedCodeLanguage} from './HighlightedCode'

// Astryx reads the color scheme and reduced motion preferences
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

function renderHighlighted(code: string, language: HighlightedCodeLanguage) {
  return render(
    <VisionTestProvider>
      <HighlightedCode code={code} data-testid="highlighted-code" language={language} size={1} />
    </VisionTestProvider>,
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

  it('sets Vision syntax custom properties to the theme colors, which follow the color scheme', () => {
    renderHighlighted('const x = 1', 'typescript')
    const pre = screen.getByTestId('highlighted-code')
    expect(pre.style.getPropertyValue('--vision-syntax-keyword')).toBe(
      'var(--sanity-color-syntax-keyword)',
    )
    expect(pre.style.getPropertyValue('--vision-syntax-string')).toBe(
      'var(--sanity-color-syntax-string)',
    )
  })
})
