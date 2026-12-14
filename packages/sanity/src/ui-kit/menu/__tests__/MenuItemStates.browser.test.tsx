import {AddIcon} from '@sanity/icons/Add'
import {Fragment} from 'react'
import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'

import {LayerProvider} from '../../layer'
import {KitProvider} from '../../theme'
import {Menu} from '../Menu'
import {MenuItem} from '../MenuItem'
import {type MenuTone} from '../types'

const TONES: MenuTone[] = ['default', 'primary', 'positive', 'caution', 'critical', 'suggest']

/** One menu per row: only one row of a menu is the active (`selected`) one */
function Rows(props: {children: (tone: MenuTone) => React.ReactNode}) {
  return (
    <>
      {TONES.map((tone) => (
        <Menu key={tone}>{props.children(tone)}</Menu>
      ))}
    </>
  )
}

describe.each(['light', 'dark'] as const)('the colors of a menu row in the %s scheme', (scheme) => {
  it('writes the icon of the selected row in the color of its text, on every tone', async () => {
    const {container} = await render(
      <KitProvider scheme={scheme}>
        <LayerProvider>
          <Rows>
            {(tone) => (
              <MenuItem icon={AddIcon} iconRight={AddIcon} selected text="Row" tone={tone} />
            )}
          </Rows>
        </LayerProvider>
      </KitProvider>,
    )
    const rows = [...container.querySelectorAll('[data-ui="MenuItem"]')]
    expect(rows).toHaveLength(TONES.length)
    for (const row of rows) {
      const style = getComputedStyle(row)
      expect(row.hasAttribute('data-selected')).toBe(true)
      for (const svg of row.querySelectorAll('svg')) {
        // The icon token of a selected row is weaker than its text on the accent: v4's icon is not
        expect(getComputedStyle(svg).color, `${row.getAttribute('data-tone')} icon`).toBe(
          style.color,
        )
      }
    }
  })

  it('paints the hotkeys with the colors of the row and its tone', async () => {
    const {container} = await render(
      <KitProvider scheme={scheme}>
        <LayerProvider>
          <Menu>
            <MenuItem hotkeys={['Ctrl', 'K']} text="Default" />
            <MenuItem hotkeys={['Ctrl', 'K']} text="Delete" tone="critical" />
          </Menu>
          <Menu>
            <MenuItem hotkeys={['Ctrl', 'K']} selected text="Selected" tone="critical" />
          </Menu>
        </LayerProvider>
      </KitProvider>,
    )
    const rows = [...container.querySelectorAll('[data-ui="MenuItem"]')]
    const keyOf = (row: Element) => getComputedStyle(row.querySelector('[data-ui="KBD"]')!)
    for (const row of rows) {
      const style = getComputedStyle(row)
      expect(keyOf(row).backgroundColor, row.textContent!).toBe(style.backgroundColor)
      expect(keyOf(row).color, row.textContent!).toBe(style.color)
    }
    const [plain, critical, selected] = rows
    expect(keyOf(critical).color).not.toBe(keyOf(plain).color)
    // The border of a key is the row's own border color, which is that of its tone
    expect(keyOf(critical).boxShadow).not.toBe(keyOf(plain).boxShadow)
    expect(keyOf(selected).boxShadow).not.toBe(keyOf(critical).boxShadow)
  })

  it('shows the selected colors on a row that is pressed too, as v4 does', async () => {
    const {container} = await render(
      <KitProvider scheme={scheme}>
        <LayerProvider>
          <Fragment>
            <Menu>
              <MenuItem selected text="Selected only" />
            </Menu>
            <Menu>
              <MenuItem pressed selected text="Pressed and selected" />
            </Menu>
            <Menu>
              <MenuItem pressed text="Pressed only" />
            </Menu>
          </Fragment>
        </LayerProvider>
      </KitProvider>,
    )
    const [selected, both, pressed] = [...container.querySelectorAll('[data-ui="MenuItem"]')]
    expect(getComputedStyle(both).backgroundColor).toBe(getComputedStyle(selected).backgroundColor)
    expect(getComputedStyle(both).color).toBe(getComputedStyle(selected).color)
    expect(getComputedStyle(pressed).backgroundColor).not.toBe(
      getComputedStyle(selected).backgroundColor,
    )
  })
})
