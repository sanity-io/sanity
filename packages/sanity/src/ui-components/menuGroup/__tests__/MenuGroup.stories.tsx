import {AddIcon} from '@sanity/icons/Add'
import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {ClipboardIcon} from '@sanity/icons/Clipboard'
import {CopyIcon} from '@sanity/icons/Copy'
import {DocumentIcon} from '@sanity/icons/Document'
import {EditIcon} from '@sanity/icons/Edit'
import {PublishIcon} from '@sanity/icons/Publish'
import {TrashIcon} from '@sanity/icons/Trash'
import {type Meta, type StoryObj} from '@storybook/react-vite'
import {expect, userEvent, waitFor, within} from 'storybook/test'

import {Card, Flex, MenuDivider, Text} from '../../../kit'
import {Button} from '../../button/Button'
import {Menu} from '../../menu/Menu'
import {MenuButton} from '../../menuButton/MenuButton'
import {MenuItem} from '../../menuItem/MenuItem'
import {MenuGroup, type MenuGroupProps} from '../MenuGroup'

const TONES = ['default', 'primary', 'positive', 'caution', 'critical'] as const

// A group opens its flyout to the right of its row. Studio call sites (e.g.
// UploadDropDownMenu, FieldActionMenuNode) pass the same right-first placement.
const SUBMENU_POPOVER: MenuGroupProps['popover'] = {
  placement: 'right-start',
}

/**
 * The studio's `ui-components` wrapper around the kit MenuGroup,
 * pinning `fontSize`/`padding` for layout consistency and adding an optional
 * tooltip. A group lives inside a `Menu` and opens its children in a flyout,
 * keeping the top level of a long menu short and scannable.
 */
const meta = {
  title: 'UI Components/Menu Group',
  component: MenuGroup,
} satisfies Meta<typeof MenuGroup>

export default meta
type Story = StoryObj<typeof meta>

/**
 * Chromatic sentinel for the wrapper's fixed padding/font: closed rows only,
 * every tone plus disabled. Nested submenus stay closed here — the `Open`
 * story covers the flyout.
 */
export const AllVariants: Story = {
  args: {text: 'Menu group'},
  render: () => (
    <Card padding={4}>
      <Card padding={1} radius={2} shadow={2} style={{maxWidth: 280}}>
        <Menu>
          {TONES.map((tone) => (
            <MenuGroup key={tone} icon={AddIcon} popover={SUBMENU_POPOVER} text={tone} tone={tone}>
              <MenuItem icon={PublishIcon} text="Child" />
            </MenuGroup>
          ))}
          <MenuGroup
            disabled
            icon={TrashIcon}
            popover={SUBMENU_POPOVER}
            text="Disabled"
            tone="critical"
          >
            <MenuItem icon={TrashIcon} text="Child" />
          </MenuGroup>
        </Menu>
      </Card>
      <Text muted size={1} style={{marginTop: 16}} as="div" trim={true}>
        closed groups — tones and disabled
      </Text>
    </Card>
  ),
}

/**
 * A document-actions menu whose long tail is chunked into `MenuGroup`
 * submenus, wrapped in a `MenuButton` so the groups are actually openable.
 * The `play` function opens the menu and the first group so the snapshot
 * captures the flyout.
 */
export const Open: Story = {
  args: {text: 'Export'},
  parameters: {chromatic: {delay: 300}},
  render: () => (
    <Flex alignItems="flex-start" justifyContent="center" paddingTop={4} style={{minHeight: 340}}>
      <MenuButton
        id="menu-group-story"
        button={<Button iconRight={ChevronDownIcon} mode="ghost" text="Document actions" />}
        menu={
          <Menu>
            <MenuItem icon={EditIcon} text="Edit" />
            <MenuItem icon={CopyIcon} text="Duplicate" />
            <MenuDivider />
            <MenuGroup icon={DocumentIcon} popover={SUBMENU_POPOVER} text="Export">
              <MenuItem icon={ClipboardIcon} text="Copy document ID" />
              <MenuItem icon={DocumentIcon} text="Export as JSON" />
            </MenuGroup>
            <MenuDivider />
            <MenuGroup
              icon={TrashIcon}
              popover={SUBMENU_POPOVER}
              text="Danger zone"
              tone="critical"
            >
              <MenuItem icon={TrashIcon} text="Delete" tone="critical" />
            </MenuGroup>
          </Menu>
        }
      />
    </Flex>
  ),
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', {name: 'Document actions'}))
    // The menu renders in the browser's top layer, and the group trigger is a menu item
    const body = within(document.body)
    await waitFor(() => expect(body.getByRole('menuitem', {name: 'Export'})).toBeVisible(), {
      timeout: 3000,
    })
    await userEvent.click(body.getByRole('menuitem', {name: 'Export'}))
    await waitFor(
      () => expect(body.getByRole('menuitem', {name: 'Export as JSON'})).toBeVisible(),
      {timeout: 3000},
    )
  },
}
