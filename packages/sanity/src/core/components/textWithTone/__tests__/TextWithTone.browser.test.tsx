import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'

import {Card, KitProvider} from '../../../../ui-kit'
import {TextWithTone} from '../TextWithTone'
import {inheritToneColor} from './TextWithTone.css'

function colorOf(testId: string): string {
  const element = document.querySelector(`[data-testid="${testId}"]`)
  if (!element) throw new Error(`No element "${testId}"`)
  return getComputedStyle(element).color
}

describe.each(['light', 'dark'] as const)('TextWithTone in the %s scheme', (scheme) => {
  it('is coloured by its tone, unless it is muted', async () => {
    await render(
      <KitProvider scheme={scheme}>
        <Card padding={3} data-testid="card">
          <TextWithTone data-testid="plain" tone="default" size={1}>
            Plain
          </TextWithTone>
          <TextWithTone data-testid="critical" tone="critical" size={1}>
            Critical
          </TextWithTone>
          <TextWithTone data-testid="muted" muted tone="critical" size={1}>
            Muted
          </TextWithTone>
        </Card>
      </KitProvider>,
    )

    const critical = colorOf('critical')
    expect(critical).not.toBe(colorOf('plain'))
    expect(critical).not.toBe(colorOf('muted'))
  })

  it('gives its colour back to a call site that overrides it with a single `&&`', async () => {
    await render(
      <KitProvider scheme={scheme}>
        <Card className={inheritToneColor} data-testid="card" padding={3}>
          <TextWithTone data-testid="critical" tone="critical" size={1}>
            Critical
          </TextWithTone>
        </Card>
      </KitProvider>,
    )

    expect(colorOf('critical')).toBe(colorOf('card'))
  })
})
