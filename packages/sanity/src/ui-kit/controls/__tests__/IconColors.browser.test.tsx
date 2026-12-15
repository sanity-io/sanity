import {AddIcon} from '@sanity/icons/Add'
import {Fragment} from 'react'
import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'

import {
  errorIcon,
  infoIcon,
  warningIcon,
} from '../../../core/form/components/formField/ValidationStatusIcon.css'
import {Icon} from '../../display/Icon/Icon'
import {Box, Card} from '../../layout'
import {KitProvider} from '../../theme'
import {Text} from '../../typography'
import {Button} from '../button/Button'
import {TextInput} from '../text-input/TextInput'

/** The color an element takes from `--card-icon-color`, whatever it is made of */
function iconColorOf(element: Element): string {
  return variableColorOf(element, '--card-icon-color')
}

/** The color a custom property resolves to at an element */
function variableColorOf(element: Element, name: string): string {
  const probe = document.createElement('i')
  probe.style.color = `var(${name})`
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

describe.each(['light', 'dark'] as const)('the standalone icon in the %s scheme', (scheme) => {
  it('takes the text color of its card, as v4 and ui5 icons outside a text do', async () => {
    const {container} = await render(
      <KitProvider scheme={scheme}>
        <Card data-testid="card" padding={2}>
          <Icon data-testid="plain" icon={AddIcon} />
          <Icon data-testid="muted" icon={AddIcon} muted />
        </Card>
      </KitProvider>,
    )
    const card = container.querySelector('[data-testid="card"]')!
    const plain = container.querySelector('[data-testid="plain"]')!
    const muted = container.querySelector('[data-testid="muted"]')!
    expect(getComputedStyle(plain).color).toBe(variableColorOf(card, '--card-fg-color'))
    expect(getComputedStyle(muted).color).toBe(variableColorOf(card, '--card-muted-fg-color'))
    expect(getComputedStyle(plain).color).not.toBe(getComputedStyle(muted).color)
  })

  it('follows an explicit tone', async () => {
    const {container} = await render(
      <KitProvider scheme={scheme}>
        <Card padding={2}>
          <Icon data-testid="plain" icon={AddIcon} />
          <Icon data-testid="critical" icon={AddIcon} tone="critical" />
        </Card>
        <Card padding={2} tone="critical">
          <Icon data-testid="in-critical" icon={AddIcon} />
        </Card>
      </KitProvider>,
    )
    const plain = container.querySelector('[data-testid="plain"]')!
    const critical = container.querySelector('[data-testid="critical"]')!
    const inCritical = container.querySelector('[data-testid="in-critical"]')!
    expect(getComputedStyle(critical).color).not.toBe(getComputedStyle(plain).color)
    expect(getComputedStyle(critical).color).toBe(getComputedStyle(inCritical).color)
  })

  it('keeps the status colors of the validation icons', async () => {
    const {container} = await render(
      <KitProvider scheme={scheme}>
        <Card data-testid="card" padding={2}>
          <Icon className={errorIcon} data-testid="error" icon={AddIcon} />
          <Icon className={warningIcon} data-testid="warning" icon={AddIcon} />
          <Icon className={infoIcon} data-testid="info" icon={AddIcon} />
        </Card>
      </KitProvider>,
    )
    const card = container.querySelector('[data-testid="card"]')!
    for (const [id, tone] of [
      ['error', 'critical'],
      ['warning', 'caution'],
      ['info', 'primary'],
    ] as const) {
      expect(getComputedStyle(container.querySelector(`[data-testid="${id}"]`)!).color, id).toBe(
        variableColorOf(card, `--card-badge-${tone}-icon-color`),
      )
    }
  })

  it('keeps the icon color of an icon of `@sanity/icons` embedded in a text', async () => {
    const {container} = await render(
      <KitProvider scheme={scheme}>
        <Card data-testid="card" padding={2}>
          <Text>
            <AddIcon data-testid="embedded" />
          </Text>
        </Card>
      </KitProvider>,
    )
    const card = container.querySelector('[data-testid="card"]')!
    expect(getComputedStyle(container.querySelector('[data-testid="embedded"]')!).color).toBe(
      iconColorOf(card),
    )
  })
})
