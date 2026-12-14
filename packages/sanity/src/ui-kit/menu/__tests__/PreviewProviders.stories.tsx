import {type Meta, type StoryObj} from '@storybook/react-vite'
import {expect, userEvent, waitFor, within} from 'storybook/test'

import {Button} from '../../controls/button/Button'
import {Menu} from '../Menu'
import {MenuButton} from '../MenuButton'
import {MenuItem} from '../MenuItem'

/**
 * A kit menu with no provider of its own: the Storybook preview mounts the `KitProvider`,
 * `LayerProvider` and `PortalProvider` the studio root mounts, so a story renders a bare `Menu`, or
 * a `MenuButton`. Without them a `Menu` outside a popup throws `useLayer(): missing context value`.
 */
const meta = {
  title: 'UI Kit/Menu/Preview providers',
  parameters: {layout: 'centered'},
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const BareMenu: Story = {
  render: () => (
    <Menu aria-label="Actions">
      <MenuItem text="Edit" />
      <MenuItem text="Duplicate" />
    </Menu>
  ),
  play: async ({canvasElement}) => {
    await expect(within(canvasElement).getByRole('menuitem', {name: 'Edit'})).toBeVisible()
  },
}

export const MenuWithoutProviders: Story = {
  render: () => (
    <MenuButton
      button={<Button text="Actions" />}
      id="actions"
      menu={
        <Menu>
          <MenuItem text="Edit" />
          <MenuItem text="Duplicate" />
        </Menu>
      }
    />
  ),
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', {name: 'Actions'}))
    await waitFor(() =>
      expect(within(document.body).getByRole('menuitem', {name: 'Edit'})).toBeVisible(),
    )
  },
}
