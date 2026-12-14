import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'

import {Card} from '../../layout/Card/Card'
import {KitProvider} from '../../theme'
import {Code} from '../Code/Code'
import {Label} from '../Label/Label'
import {Text} from '../Text/Text'

function colorOf(testId: string): string {
  const element = document.querySelector(`[data-testid="${testId}"]`)
  if (!element) throw new Error(`No element "${testId}"`)
  return getComputedStyle(element).color
}

describe.each(['light', 'dark'] as const)('text in a primary card in the %s scheme', (scheme) => {
  it('is never the accent shade of the theme: code and muted text are neutral or the fg of the card', async () => {
    await render(
      <KitProvider scheme={scheme}>
        <Card data-testid="default-card" padding={3}>
          <Text as="div" data-testid="default-muted" muted trim>
            Muted
          </Text>
        </Card>
        <Card data-testid="primary-card" padding={3} tone="primary">
          <Text as="div" data-testid="muted" muted trim>
            Muted
          </Text>
          <Text as="div" trim>
            <code data-testid="text-code">code</code>
          </Text>
          <Code data-testid="code" size={1}>
            code
          </Code>
          <Code muted data-testid="code-muted" size={1}>
            code
          </Code>
          <Label data-testid="label" muted>
            Label
          </Label>
          <div style={{color: 'var(--card-code-fg-color)'}} data-testid="code-fg-variable">
            code colour
          </div>
        </Card>
      </KitProvider>,
    )

    const fg = colorOf('primary-card')
    // What a call site that paints with the tone's code colour gets
    expect(colorOf('code-fg-variable')).toBe(fg)
    expect(colorOf('text-code')).toBe(fg)
    // Muted text is the neutral surface's muted colour, not an accent shade
    expect(colorOf('muted')).toBe(colorOf('default-muted'))
    expect(colorOf('code-muted')).toBe(colorOf('default-muted'))
  })
})
