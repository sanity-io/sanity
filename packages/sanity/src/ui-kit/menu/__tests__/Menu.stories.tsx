import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {CopyIcon} from '@sanity/icons/Copy'
import {EditIcon} from '@sanity/icons/Edit'
import {PublishIcon} from '@sanity/icons/Publish'
import {TrashIcon} from '@sanity/icons/Trash'
import {type Meta, type StoryObj} from '@storybook/react-vite'
import {expect, userEvent, waitFor, within} from 'storybook/test'

import {Button} from '../../controls/button/Button'
import {withKitScheme} from '../../theme/__tests__/KitStory'
import {Menu, type MenuProps} from '../Menu'
import {MenuButton} from '../MenuButton'
import {MenuDivider} from '../MenuDivider'
import {MenuGroup} from '../MenuGroup'
import {MenuItem} from '../MenuItem'

function ActionsMenu(props: MenuProps) {
  return (
    <Menu {...props}>
      <MenuItem icon={EditIcon} text="Edit" />
      <MenuItem hotkeys={['Ctrl', 'Alt', 'P']} icon={PublishIcon} text="Publish" />
      <MenuItem icon={CopyIcon} text="Duplicate" pressed />
      <MenuItem disabled icon={CopyIcon} text="Copy link (disabled)" />
      <MenuGroup icon={CopyIcon} text="Copy to">
        <MenuItem text="Release one" />
        <MenuItem text="Release two" />
      </MenuGroup>
      <MenuDivider />
      <MenuItem icon={TrashIcon} text="Delete" tone="critical" />
    </Menu>
  )
}

/**
 * The menu family of the kit: `Menu` with `MenuItem`, `MenuGroup` and `MenuDivider`, and the
 * `MenuButton` that opens one in a Base UI popover. The `play` functions open the popups, so the
 * snapshot has them.
 */
const meta = {
  title: 'UI Kit/Menu',
  component: Menu,
  parameters: {chromatic: {delay: 300}},
} satisfies Meta<typeof Menu>

export default meta
type Story = StoryObj<typeof meta>

export const InPlace: Story = {
  decorators: [withKitScheme('light')],
  render: () => (
    <div style={{width: 260}}>
      <ActionsMenu />
    </div>
  ),
}

export const InPlaceDark: Story = {
  decorators: [withKitScheme('dark')],
  render: InPlace.render,
}

function Trigger() {
  return (
    <MenuButton
      button={<Button mode="ghost" text="Document actions" />}
      id="document-actions"
      menu={<ActionsMenu />}
      popover={{placement: 'bottom-start'}}
    />
  )
}

async function openMenu(canvasElement: HTMLElement) {
  const canvas = within(canvasElement)
  await userEvent.click(canvas.getByRole('button', {name: 'Document actions'}))
  await waitFor(() => expect(within(document.body).getByRole('menu')).toBeInTheDocument())
}

export const Open: Story = {
  decorators: [withKitScheme('light')],
  render: () => <Trigger />,
  play: async ({canvasElement}) => openMenu(canvasElement),
}

export const OpenDark: Story = {
  decorators: [withKitScheme('dark')],
  render: () => <Trigger />,
  play: async ({canvasElement}) => openMenu(canvasElement),
}

export const OpenWithSubmenu: Story = {
  decorators: [withKitScheme('light')],
  render: () => <Trigger />,
  play: async ({canvasElement}) => {
    await openMenu(canvasElement)
    await userEvent.click(within(document.body).getByRole('button', {name: 'Copy to'}))
    await waitFor(() =>
      expect(
        within(document.body).getByRole('menuitem', {name: 'Release one'}),
      ).toBeInTheDocument(),
    )
  },
}

export const OpenWithSubmenuDark: Story = {
  decorators: [withKitScheme('dark')],
  render: OpenWithSubmenu.render,
  play: OpenWithSubmenu.play,
}

export const IconButtonTrigger: Story = {
  decorators: [withKitScheme('light')],
  render: () => (
    <MenuButton
      button={<Button aria-label="More" mode="ghost" text="More" />}
      id="more"
      menu={
        <Menu>
          <MenuItem iconRight={ChevronDownIcon} text="With a right icon" />
          <MenuItem text="Plain" />
        </Menu>
      }
    />
  ),
}
