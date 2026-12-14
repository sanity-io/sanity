import {
  Card as V4Card,
  Checkbox as V4Checkbox,
  Radio as V4Radio,
  Switch as V4Switch,
  ThemeProvider,
} from '@sanity/ui'
import {buildTheme} from '@sanity/ui/theme'
import {type ReactNode} from 'react'
import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {userEvent} from 'vitest/browser'

import {Card as KitCard} from '../../layout/Card/Card'
import {KitProvider} from '../../theme'
import {Button} from '../button/Button'
import {Checkbox} from '../checkbox/Checkbox'
import {Radio} from '../radio/Radio'
import {Switch} from '../switch/Switch'

const theme = buildTheme()
const SCHEMES = ['light', 'dark'] as const

type Kind = 'checkbox' | 'switch' | 'radio'
type Interaction = 'none' | 'hover' | 'focus'
interface State {
  checked?: boolean
  disabled?: boolean
  indeterminate?: boolean
  readOnly?: boolean
}

const STATES: Array<[name: string, state: State, interaction: Interaction]> = [
  ['off', {checked: false}, 'none'],
  ['off, hovered', {checked: false}, 'hover'],
  ['off, focused', {checked: false}, 'focus'],
  ['on', {checked: true}, 'none'],
  ['on, hovered', {checked: true}, 'hover'],
  ['on, focused', {checked: true}, 'focus'],
  ['on, disabled', {checked: true, disabled: true}, 'none'],
  ['off, disabled', {checked: false, disabled: true}, 'none'],
  ['on, read-only', {checked: true, readOnly: true}, 'none'],
  ['off, read-only', {checked: false, readOnly: true}, 'none'],
  ['indeterminate', {checked: false, indeterminate: true}, 'none'],
  ['indeterminate, checked', {checked: true, indeterminate: true}, 'none'],
]

type Look = Record<string, string>

/** What a control paints, read from the element that draws it */
function lookOf(root: Element, kind: Kind, interaction: Interaction): Look {
  const drawn = root.querySelector('input')!.nextElementSibling!
  const style = getComputedStyle(drawn)
  // The ring around a focused control is the focus color of the theme, which is not v4's blue
  const ring = interaction === 'focus'
  if (kind === 'switch') {
    return {
      thumb: getComputedStyle(drawn.querySelector('[data-ui="Switch__thumb"]')!).backgroundColor,
      track: getComputedStyle(drawn.querySelector('[data-ui="Switch__track"]')!).backgroundColor,
    }
  }
  if (kind === 'checkbox') {
    return {
      bg: style.backgroundColor,
      fg: style.color,
      ...(ring ? {} : {border: style.boxShadow}),
    }
  }
  const dot = getComputedStyle(drawn, '::after')
  return {
    bg: style.backgroundColor,
    dot: dot.backgroundColor,
    dotOpacity: dot.opacity,
    ...(ring ? {} : {border: style.boxShadow}),
  }
}

function renderControl(impl: 'v4' | 'kit', kind: Kind, state: State): ReactNode {
  const props = {...state, onChange: () => {}}
  if (impl === 'v4') {
    const Control = kind === 'checkbox' ? V4Checkbox : kind === 'switch' ? V4Switch : V4Radio
    return <Control {...props} />
  }
  const Control = kind === 'checkbox' ? Checkbox : kind === 'switch' ? Switch : Radio
  return <Control {...props} />
}

describe('the checkbox, switch and radio against @sanity/ui v4', () => {
  it('paint every state as v4 does, in both schemes', {timeout: 120_000}, async () => {
    const cells: Array<{
      kind: Kind
      interaction: Interaction
      key: string
      name: string
      scheme: (typeof SCHEMES)[number]
    }> = []
    for (const scheme of SCHEMES) {
      for (const kind of ['checkbox', 'switch', 'radio'] as const) {
        for (const [name, state, interaction] of STATES) {
          if (kind === 'radio' && state.indeterminate) continue
          cells.push({kind, interaction, key: `${scheme}|${kind}|${name}`, name, scheme})
        }
      }
    }
    const stateOf = (name: string) => STATES.find(([n]) => n === name)![1]

    await render(
      <div style={{display: 'flex', flexWrap: 'wrap'}}>
        {SCHEMES.map((scheme) => (
          <div key={scheme}>
            <ThemeProvider scheme={scheme} theme={theme}>
              <V4Card padding={2}>
                {cells
                  .filter((cell) => cell.scheme === scheme)
                  .map((cell) => (
                    <div
                      data-key={`v4|${cell.key}`}
                      key={cell.key}
                      style={{display: 'inline-block', margin: 6}}
                    >
                      {renderControl('v4', cell.kind, stateOf(cell.name))}
                    </div>
                  ))}
              </V4Card>
            </ThemeProvider>
            <KitProvider scheme={scheme}>
              <KitCard padding={2}>
                {cells
                  .filter((cell) => cell.scheme === scheme)
                  .map((cell) => (
                    <div
                      data-key={`kit|${cell.key}`}
                      key={cell.key}
                      style={{display: 'inline-block', margin: 6}}
                    >
                      {renderControl('kit', cell.kind, stateOf(cell.name))}
                    </div>
                  ))}
              </KitCard>
            </KitProvider>
          </div>
        ))}
      </div>,
    )

    const looks: Record<string, Look> = {}
    for (const impl of ['v4', 'kit'] as const) {
      for (const cell of cells) {
        const root = document.querySelector(`[data-key="${impl}|${cell.key}"]`)!
        const input = root.querySelector('input')!
        if (cell.interaction === 'hover') await userEvent.hover(root as HTMLElement)
        if (cell.interaction === 'focus') {
          await userEvent.keyboard('{Shift}')
          input.focus()
        }
        looks[`${impl}|${cell.key}`] = lookOf(root, cell.kind, cell.interaction)
        if (cell.interaction === 'hover') await userEvent.unhover(root as HTMLElement)
        if (cell.interaction === 'focus') input.blur()
      }
    }

    const differences = cells
      .filter(
        (cell) =>
          JSON.stringify(looks[`v4|${cell.key}`]) !== JSON.stringify(looks[`kit|${cell.key}`]),
      )
      .map((cell) => ({
        cell: cell.key,
        kit: looks[`kit|${cell.key}`],
        v4: looks[`v4|${cell.key}`],
      }))
    expect(differences).toEqual([])
  })
})

describe.each(SCHEMES)('the button in the %s scheme', (scheme) => {
  it('is drawn selected for `selected` only, never for `pressed` or `aria-pressed`', async () => {
    const {container} = await render(
      <KitProvider scheme={scheme}>
        <Button data-testid="plain" mode="ghost" text="Plain" />
        <Button data-testid="selected" mode="ghost" selected text="Selected" />
        <Button data-testid="pressed" mode="ghost" pressed text="Pressed" />
        <Button aria-pressed data-testid="aria" mode="ghost" text="Aria" />
      </KitProvider>,
    )
    const backgroundOf = (id: string) =>
      getComputedStyle(container.querySelector(`[data-testid="${id}"]`)!).backgroundColor
    expect(backgroundOf('selected')).not.toBe(backgroundOf('plain'))
    expect(backgroundOf('pressed')).toBe(backgroundOf('plain'))
    expect(backgroundOf('aria')).toBe(backgroundOf('plain'))
  })
})
