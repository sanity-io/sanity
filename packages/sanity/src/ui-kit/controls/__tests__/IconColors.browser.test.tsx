import {AddIcon} from '@sanity/icons/Add'
import {Fragment} from 'react'
import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'

import {Box} from '../../layout'
import {KitProvider} from '../../theme'
import {Button} from '../button/Button'
import {TextInput} from '../text-input/TextInput'

/** The color an element takes from `--card-icon-color`, whatever it is made of */
function iconColorOf(element: Element): string {
  const probe = document.createElement('i')
  probe.style.color = 'var(--card-icon-color)'
  element.append(probe)
  const color = getComputedStyle(probe).color
  probe.remove()
  return color
}

describe.each(['light', 'dark'] as const)('the icons of controls in the %s scheme', (scheme) => {
  it('take the icon color of the button: bleed and ghost icons are lighter than their text', async () => {
    const {container} = await render(
      <KitProvider scheme={scheme}>
        {(['default', 'ghost', 'bleed'] as const).map((mode) => (
          <Fragment key={mode}>
            <Button data-testid={mode} icon={AddIcon} mode={mode} text="Label" />
          </Fragment>
        ))}
      </KitProvider>,
    )
    for (const mode of ['default', 'ghost', 'bleed']) {
      const button = container.querySelector(`[data-testid="${mode}"]`)!
      const svg = button.querySelector('svg')!
      expect(getComputedStyle(svg).color, mode).toBe(iconColorOf(button))
    }
    const bleed = container.querySelector('[data-testid="bleed"]')!
    expect(getComputedStyle(bleed.querySelector('svg')!).color).not.toBe(
      getComputedStyle(bleed).color,
    )
    const ghost = container.querySelector('[data-testid="ghost"]')!
    expect(getComputedStyle(ghost.querySelector('svg')!).color).not.toBe(
      getComputedStyle(ghost).color,
    )
  })

  it('take the muted icon color in a text input, and the input fills the box around it', async () => {
    const {container} = await render(
      <KitProvider scheme={scheme}>
        <Box data-testid="box">
          <TextInput icon={AddIcon} iconRight={AddIcon} onChange={() => {}} value="abc" />
        </Box>
        <Box data-testid="disabled-box">
          <TextInput disabled icon={AddIcon} onChange={() => {}} value="abc" />
        </Box>
      </KitProvider>,
    )
    const field = container.querySelector('[data-testid="box"]')!
    const [left] = field.querySelectorAll('svg')
    expect(getComputedStyle(left).color).toBe(iconColorOf(field))
    expect(getComputedStyle(left).color).not.toBe(
      getComputedStyle(field.querySelector('input')!).color,
    )
    expect(getComputedStyle(field.querySelector('[data-ui="TextInput"]')!).display).not.toBe(
      'inline',
    )
    expect(field.getBoundingClientRect().height).toBe(
      field.querySelector('input')!.getBoundingClientRect().height,
    )

    const disabled = container.querySelector('[data-testid="disabled-box"]')!
    expect(getComputedStyle(disabled.querySelector('svg')!).color).toBe(
      getComputedStyle(disabled.querySelector('input')!).color,
    )
  })
})
