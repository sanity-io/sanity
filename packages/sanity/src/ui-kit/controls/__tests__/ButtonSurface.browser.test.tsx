import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {userEvent} from 'vitest/browser'

import {Card} from '../../layout/Card/Card'
import {KitProvider} from '../../theme'
import {Button} from '../button/Button'
import {keepCardColors} from './ButtonSurface.css'

const SCHEMES = ['light', 'dark'] as const

function styleOf(testId: string): CSSStyleDeclaration {
  const element = document.querySelector(`[data-testid="${testId}"]`)
  if (!element) throw new Error(`No element "${testId}"`)
  return getComputedStyle(element)
}

describe.each(SCHEMES)('a Button in the %s scheme', (scheme) => {
  it('takes the tone of the card it is in when it has none of its own', async () => {
    await render(
      <KitProvider scheme={scheme}>
        <Card padding={3}>
          <Button data-testid="plain-ghost" mode="ghost" text="Ghost" />
          <Button data-testid="caution-ghost" mode="ghost" text="Ghost" tone="caution" />
          <Button data-testid="critical-bleed" mode="bleed" text="Bleed" tone="critical" />
          <Button data-testid="plain-solid" text="Solid" />
          <Button data-testid="caution-solid" text="Solid" tone="caution" />
        </Card>
        <Card padding={3} tone="caution">
          <Button data-testid="in-caution-ghost" mode="ghost" text="Ghost" />
          <Button data-testid="in-caution-solid" text="Solid" />
        </Card>
        <Card padding={3} tone="critical">
          <Button data-testid="in-critical-bleed" mode="bleed" text="Bleed" />
          <Button data-testid="in-critical-primary" mode="bleed" text="Bleed" tone="primary" />
        </Card>
      </KitProvider>,
    )

    // The card's tone, as the explicit tone paints it
    for (const [inCard, explicit] of [
      ['in-caution-ghost', 'caution-ghost'],
      ['in-caution-solid', 'caution-solid'],
      ['in-critical-bleed', 'critical-bleed'],
    ]) {
      expect(styleOf(inCard).color, inCard).toBe(styleOf(explicit).color)
      expect(styleOf(inCard).backgroundColor, inCard).toBe(styleOf(explicit).backgroundColor)
    }
    expect(styleOf('in-caution-ghost').color).not.toBe(styleOf('plain-ghost').color)
    expect(styleOf('in-caution-solid').backgroundColor).not.toBe(
      styleOf('plain-solid').backgroundColor,
    )
    // A tone of its own is kept
    expect(styleOf('in-critical-primary').color).not.toBe(styleOf('in-critical-bleed').color)
  })

  it('does not paint a box of its own on the neutral surface when it is a bleed button', async () => {
    await render(
      <KitProvider scheme={scheme}>
        <Card data-testid="readonly-card" padding={3} tone="transparent">
          <Button data-testid="bleed" disabled mode="bleed" text="Upload" />
          <Button data-testid="bleed-enabled" mode="bleed" text="Upload" />
          <Button data-testid="ghost" disabled mode="ghost" text="Select" />
        </Card>
        <Card padding={3}>
          <Button data-testid="ghost-default" disabled mode="ghost" text="Select" />
        </Card>
      </KitProvider>,
    )

    const card = styleOf('readonly-card').backgroundColor
    expect(styleOf('bleed').backgroundColor).toBe(card)
    expect(styleOf('bleed-enabled').backgroundColor).toBe(card)
    // A ghost button is a step off the card, not the box of the default surface
    expect(styleOf('ghost').backgroundColor).not.toBe(card)
    expect(styleOf('ghost').backgroundColor).not.toBe(styleOf('ghost-default').backgroundColor)
  })

  it('hovers with the colours of its tone, and a call site `&&` rule wins over them', async () => {
    await render(
      <KitProvider scheme={scheme}>
        <Card padding={3}>
          <Button data-testid="plain" mode="ghost" text="Plain" />
          <Button className={keepCardColors} data-testid="kept" mode="ghost" text="Kept" />
          <Button className={keepCardColors} data-testid="kept-solid" text="Kept" tone="primary" />
        </Card>
      </KitProvider>,
    )

    const plain = styleOf('plain').backgroundColor
    await userEvent.hover(document.querySelector<HTMLElement>('[data-testid="plain"]')!)
    await expect.poll(() => styleOf('plain').backgroundColor).not.toBe(plain)

    for (const testId of ['kept', 'kept-solid']) {
      expect(styleOf(testId).backgroundColor, testId).toBe('rgb(255, 0, 255)')
      await userEvent.hover(document.querySelector<HTMLElement>(`[data-testid="${testId}"]`)!)
      // Past the transition of the colours: a button that took the hovered ones would be there by now
      await new Promise((resolve) => setTimeout(resolve, 400))
      expect(styleOf(testId).backgroundColor, `${testId} hovered`).toBe('rgb(255, 0, 255)')
      expect(styleOf(testId).color, `${testId} hovered`).toBe('rgb(0, 255, 255)')
    }
    await userEvent.unhover(document.querySelector<HTMLElement>('[data-testid="kept"]')!)
  })

  it('shrinks below its label, which truncates', async () => {
    await render(
      <KitProvider scheme={scheme}>
        <div data-testid="frame" style={{width: 120}}>
          <Button
            data-testid="long"
            mode="bleed"
            style={{maxWidth: '100%'}}
            text="A label that is a lot longer than the button can be"
          />
        </div>
      </KitProvider>,
    )

    const frame = document.querySelector<HTMLElement>('[data-testid="frame"]')!
    const button = document.querySelector<HTMLElement>('[data-testid="long"]')!
    expect(button.getBoundingClientRect().width).toBeLessThanOrEqual(frame.clientWidth)
    expect(button.scrollWidth).toBeLessThanOrEqual(button.clientWidth + 1)
  })
})
