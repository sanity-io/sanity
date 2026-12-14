import {HStack} from '@astryxdesign/core/HStack'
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

import {Caption, Surface} from '../../__tests__/storyLayout'
import {type StateTone} from '../../_shared/tones'
import {Button} from '../../button/Button'
import {Menu} from '../../menu/Menu'
import {MenuDivider} from '../../menu/MenuDivider'
import {MenuButton} from '../../menuButton/MenuButton'
import {MenuItem} from '../../menuItem/MenuItem'
import {MenuGroup, type MenuGroupProps} from '../MenuGroup'

const TONES: StateTone[] = ['default', 'primary', 'positive', 'caution', 'critical']

// A menu group opens its submenu to the right of its row. Studio call sites (e.g.
// UploadDropDownMenu, FieldActionMenuNode) pass a right-first placement whose
// fallbacks lead with `left-start`, so a starved edge flips to the other side
// instead of stacking below.
const SUBMENU_POPOVER: MenuGroupProps['popover'] = {
  placement: 'right-start',
  fallbackPlacements: ['left-start', 'bottom', 'top'],
}

/**
 * The studio's `ui-components` menu group, which pins its layout and adds an optional tooltip. A
 * group lives inside a `Menu` and opens its children in a flyout, keeping the top level of a long
 * menu short and scannable.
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
    <Surface padding={4}>
      <Surface padding={1} shadow style={{maxWidth: 280}}>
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
      </Surface>
      <div style={{marginTop: 16}}>
        <Caption>closed groups — tones and disabled</Caption>
      </div>
    </Surface>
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
    <HStack align="start" justify="center" paddingBlockStart={5} style={{minHeight: 340}}>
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
        popover={{portal: true}}
      />
    </HStack>
  ),
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', {name: 'Document actions'}))
    // The menu opens in the top layer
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
