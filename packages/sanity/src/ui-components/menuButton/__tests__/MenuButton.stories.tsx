import {HStack} from '@astryxdesign/core/HStack'
import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {CopyIcon} from '@sanity/icons/Copy'
import {EditIcon} from '@sanity/icons/Edit'
import {PublishIcon} from '@sanity/icons/Publish'
import {TrashIcon} from '@sanity/icons/Trash'
import {type Meta, type StoryObj} from '@storybook/react-vite'
import {expect, userEvent, waitFor, within} from 'storybook/test'

import {Button} from '../../button/Button'
import {Menu} from '../../menu/Menu'
import {MenuDivider} from '../../menu/MenuDivider'
import {MenuItem} from '../../menuItem/MenuItem'
import {MenuButton} from '../MenuButton'

/**
 * The studio's `ui-components` menu button, which opens its menu in an animated popover. The
 * caller composes the trigger and the `Menu`; the component takes care of the popover wiring
 * (open/close, focus, dismissal) following the WAI-ARIA menu button pattern. `Menu` is the studio
 * menu (4px on every side) and `MenuDivider` its separator. The `play` function opens the menu so
 * the snapshot captures the top-layer popover, not just the trigger.
 */
const meta = {
  title: 'UI Components/Menu Button',
  component: MenuButton,
  decorators: [
    (Story) => (
      <HStack align="start" justify="center" paddingBlockStart={5} style={{minHeight: 320}}>
        <Story />
      </HStack>
    ),
  ],
  parameters: {chromatic: {delay: 300}},
} satisfies Meta<typeof MenuButton>

export default meta
type Story = StoryObj<typeof meta>

export const Open: Story = {
  args: {
    id: 'document-actions-menu',
    button: <Button iconRight={ChevronDownIcon} mode="ghost" text="Document actions" />,
    menu: (
      <Menu>
        <MenuItem icon={EditIcon} text="Edit" />
        <MenuItem hotkeys={['Ctrl', 'Alt', 'P']} icon={PublishIcon} text="Publish" />
        <MenuItem icon={CopyIcon} text="Duplicate" />
        <MenuDivider />
        <MenuItem icon={TrashIcon} text="Delete" tone="critical" />
      </Menu>
    ),
    popover: {portal: true},
  },
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', {name: 'Document actions'}))
    // The menu opens in the top layer
    const body = within(document.body)
    await waitFor(() => expect(body.getByRole('menuitem', {name: 'Delete'})).toBeVisible(), {
      timeout: 3000,
    })
  },
}
