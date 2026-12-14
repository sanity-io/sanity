import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'

import {Card} from '../../layout/Card/Card'
import {KitProvider} from '../../theme'
import {Button} from '../button/Button'

const SCHEMES = ['light', 'dark'] as const

function style(testId: string): CSSStyleDeclaration {
  const element = document.querySelector(`[data-testid="${testId}"]`)
  if (!element) throw new Error(`No element "${testId}"`)
  return getComputedStyle(element)
}

describe.each(SCHEMES)('a Card inside a Button in the %s scheme', (scheme) => {
  it('keeps its own border and background, as a Card in v4 does', async () => {
    await render(
      <KitProvider scheme={scheme}>
        <Card padding={3}>
          <Card border data-testid="alone" padding={2} radius={2}>
            Alone
          </Card>
          <Button data-testid="bleed" mode="bleed">
            <Card border data-testid="in-bleed" padding={2} radius={2}>
              In a bleed button
            </Card>
          </Button>
          <Button data-testid="ghost" mode="ghost">
            <Card border data-testid="in-ghost" padding={2} radius={2}>
              In a ghost button
            </Card>
          </Button>
          <Button data-testid="solid" tone="primary">
            <Card border data-testid="in-solid" padding={2} radius={2} tone="primary">
              In a solid button
            </Card>
          </Button>
        </Card>
      </KitProvider>,
    )

    const alone = style('alone')
    for (const id of ['in-bleed', 'in-ghost']) {
      const card = style(id)
      expect(card.getPropertyValue('border-top-color'), id).toBe(alone.borderTopColor)
      expect(card.getPropertyValue('background-color'), id).toBe(alone.backgroundColor)
      expect(card.getPropertyValue('--card-border-color'), id).toBe(
        alone.getPropertyValue('--card-border-color'),
      )
    }
    // A toned Card inside a button is its own tone, not the button's
    expect(style('in-solid').getPropertyValue('--card-bg-color')).not.toBe(
      style('solid').getPropertyValue('--card-bg-color'),
    )
  })

  it('does not change the colours of the button itself or of the text in it', async () => {
    await render(
      <KitProvider scheme={scheme}>
        <Button data-testid="plain" mode="ghost" text="Label" />
        <Button data-testid="with-card" mode="ghost">
          <Card data-testid="inner" padding={1}>
            Label
          </Card>
        </Button>
      </KitProvider>,
    )

    expect(style('with-card').backgroundColor).toBe(style('plain').backgroundColor)
    expect(style('with-card').getPropertyValue('--card-fg-color')).toBe(
      style('plain').getPropertyValue('--card-fg-color'),
    )
  })
})
