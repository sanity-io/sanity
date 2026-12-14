import {UsersIcon} from '@sanity/icons/Users'
import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'

import {KitProvider} from '../../../../../ui-kit'
import {ConditionMenuButton} from '../ConditionMenuButton'

const AUDIENCE = {value: 'audience', title: 'Audience', icon: UsersIcon}

describe.each(['light', 'dark'] as const)('ConditionMenuButton in the %s scheme', (scheme) => {
  it('paints the icons of the trigger in the icon colour of the button, as it did in v4', async () => {
    await render(
      <KitProvider scheme={scheme}>
        <ConditionMenuButton
          label="Key"
          onSelect={() => undefined}
          options={[AUDIENCE]}
          placeholder="Pick a key"
          selected={AUDIENCE}
          testId="condition"
        />
      </KitProvider>,
    )

    const button = document.querySelector<HTMLElement>('[data-testid="condition-menu-button"]')!
    const buttonStyle = getComputedStyle(button)
    const iconColor = buttonStyle.getPropertyValue('--card-icon-color').trim()
    expect(iconColor).not.toBe('')

    const probe = document.createElement('span')
    probe.style.color = 'var(--card-icon-color)'
    button.append(probe)
    const expected = getComputedStyle(probe).color
    probe.remove()
    expect(expected).not.toBe(buttonStyle.color)

    const icons = button.querySelectorAll('svg')
    expect(icons).toHaveLength(2)
    for (const icon of icons) expect(getComputedStyle(icon).color).toBe(expected)
  })
})
