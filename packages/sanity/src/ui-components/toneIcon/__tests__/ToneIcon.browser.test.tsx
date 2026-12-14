import {ErrorOutlineIcon} from '@sanity/icons/ErrorOutline'
import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'

import {Button, Card, Icon, KitProvider, Text} from '../../../ui-kit'
import {ToneIcon} from '../ToneIcon'

/** The colour a `--card-badge-<tone>-icon-color` resolves to on `reference` */
function badgeIconColor(reference: Element, tone: string): string {
  const probe = document.createElement('span')
  probe.style.color = `var(--card-badge-${tone}-icon-color)`
  reference.append(probe)
  const color = getComputedStyle(probe).color
  probe.remove()
  return color
}

function iconOf(testId: string): SVGElement {
  const icon = document.querySelector(`[data-testid="${testId}"] svg`)
  if (!(icon instanceof SVGElement)) throw new Error(`No icon in "${testId}"`)
  return icon
}

describe.each(['light', 'dark'] as const)('ToneIcon in the %s scheme', (scheme) => {
  it('paints the icon in the icon colour of its tone, in every place an icon goes', async () => {
    await render(
      <KitProvider scheme={scheme}>
        <Card data-testid="card" padding={3}>
          <div data-testid="in-icon">
            <Icon icon={<ToneIcon icon={ErrorOutlineIcon} tone="critical" />} size={1} />
          </div>
          <div data-testid="in-icon-caution">
            <Icon icon={<ToneIcon icon={WarningOutlineIcon} tone="caution" />} size={1} />
          </div>
          <Text as="div" data-testid="in-text" size={1}>
            <ToneIcon icon={ErrorOutlineIcon} tone="critical" />
          </Text>
          <Button
            data-testid="in-button"
            icon={<ToneIcon icon={ErrorOutlineIcon} tone="critical" />}
            mode="ghost"
            text="Report"
          />
        </Card>
      </KitProvider>,
    )

    const card = document.querySelector('[data-testid="card"]')!
    const critical = badgeIconColor(card, 'critical')
    const caution = badgeIconColor(card, 'caution')
    expect(critical).not.toBe(caution)

    expect(getComputedStyle(iconOf('in-icon')).color).toBe(critical)
    expect(getComputedStyle(iconOf('in-icon-caution')).color).toBe(caution)
    expect(getComputedStyle(iconOf('in-text')).color).toBe(critical)
    expect(getComputedStyle(iconOf('in-button')).color).toBe(critical)
  })
})
