import {AddIcon} from '@sanity/icons/Add'
import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'

import {VariantMark} from '../../../core/variants/components/VariantMark'
import {MenuItem as StudioMenuItem} from '../../../ui-components/menuItem/MenuItem'
import {LayerProvider} from '../../layer'
import {KitProvider} from '../../theme'
import {Menu} from '../Menu'
import {MenuItem} from '../MenuItem'

const Svg = () => (
  <svg height="20" viewBox="0 0 20 20" width="20">
    <circle cx="10" cy="10" r="9" />
  </svg>
)

function heightsOf(container: HTMLElement): Record<string, number> {
  return Object.fromEntries(
    [...container.querySelectorAll('[data-ui="MenuItem"]')].map((row) => [
      row.textContent,
      row.getBoundingClientRect().height,
    ]),
  )
}

describe('the height of a menu row', () => {
  it('is 24px of padding and one line of size 1 text, with or without an icon', async () => {
    const {container} = await render(
      <KitProvider scheme="light">
        <LayerProvider>
          <Menu>
            <MenuItem text="plain" />
            <MenuItem icon={AddIcon} text="sanity icon" />
            <MenuItem icon={<Svg />} text="custom svg" />
            <MenuItem iconRight={<Svg />} text="custom svg right" />
            <MenuItem text="hotkeys" hotkeys={['Ctrl', 'K']} />
          </Menu>
        </LayerProvider>
      </KitProvider>,
    )
    expect(heightsOf(container)).toEqual({
      'plain': 33,
      'sanity icon': 33,
      'custom svg': 33,
      'custom svg right': 33,
      'hotkeysCtrlK': 33,
    })
  })

  it('does not grow for the 20px mark that the studio puts in a row', async () => {
    const {container} = await render(
      <KitProvider scheme="light">
        <LayerProvider>
          <Menu>
            <StudioMenuItem text="studio plain" />
            <StudioMenuItem icon={AddIcon} text="studio icon" />
            <StudioMenuItem icon={<VariantMark size="row" />} text="studio mark" />
          </Menu>
        </LayerProvider>
      </KitProvider>,
    )
    // The text of the studio's row is `Text` of size 1, 19.5px high, 9.5px trimmed
    expect(heightsOf(container)).toEqual({
      'studio plain': 33.5,
      'studio icon': 33.5,
      'studio mark': 33.5,
    })
  })
})
