import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'

import {Button} from '../../controls/button/Button'
import {Card} from '../../layout/Card/Card'
import {Code} from '../../typography/Code/Code'
import {KitProvider} from '../KitProvider'

describe.each(['light', 'dark'] as const)('the neutral tone in the %s scheme', (scheme) => {
  it('paints a card on the muted surface of the theme, not the default one', async () => {
    const {container} = await render(
      <KitProvider scheme={scheme}>
        <Card data-testid="default" padding={2} tone="default">
          x
        </Card>
        <Card data-testid="neutral" padding={2} tone="neutral">
          x
        </Card>
        <Card data-testid="muted" padding={2} tone="transparent">
          x
        </Card>
      </KitProvider>,
    )
    const style = (id: string) =>
      getComputedStyle(container.querySelector(`[data-testid="${id}"]`)!)
    expect(style('neutral').backgroundColor).not.toBe(style('default').backgroundColor)
    expect(style('neutral').backgroundColor).toBe(style('muted').backgroundColor)
    expect(style('neutral').color).toBe(style('muted').color)
  })

  it('paints a solid button gray, and its ghost and bleed buttons like the default ones', async () => {
    const {container} = await render(
      <KitProvider scheme={scheme}>
        {(['default', 'ghost', 'bleed'] as const).map((mode) => (
          <div key={mode}>
            <Button data-testid={`${mode}-default`} mode={mode} text="x" tone="default" />
            <Button data-testid={`${mode}-neutral`} mode={mode} text="x" tone="neutral" />
          </div>
        ))}
      </KitProvider>,
    )
    const style = (id: string) =>
      getComputedStyle(container.querySelector(`[data-testid="${id}"]`)!)
    expect(style('default-neutral').backgroundColor).not.toBe(
      style('default-default').backgroundColor,
    )
    expect(style('ghost-neutral').backgroundColor).toBe(style('ghost-default').backgroundColor)
    expect(style('bleed-neutral').backgroundColor).toBe(style('bleed-default').backgroundColor)
  })

  it('keeps the text of code neutral inside a tinted card', async () => {
    const {container} = await render(
      <KitProvider scheme={scheme}>
        {(['default', 'critical', 'primary', 'positive'] as const).map((tone) => (
          <Card key={tone} padding={2} tone={tone}>
            <Code data-testid={tone} size={1}>
              code
            </Code>
          </Card>
        ))}
      </KitProvider>,
    )
    const colors = ['default', 'critical', 'primary', 'positive'].map(
      (tone) => getComputedStyle(container.querySelector(`[data-testid="${tone}"]`)!).color,
    )
    expect(new Set(colors).size).toBe(1)
  })
})
