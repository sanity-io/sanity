import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {CopyIcon} from '@sanity/icons/Copy'
import {EditIcon} from '@sanity/icons/Edit'
import {PublishIcon} from '@sanity/icons/Publish'
import {TrashIcon} from '@sanity/icons/Trash'
import {type Meta, type StoryObj} from '@storybook/react-vite'
import {expect, userEvent, waitFor, within} from 'storybook/test'

import {TestWrapper} from '../../../../../test/browser/TestWrapper'
import {type StateTone} from '../../../../ui-components/_shared/tones'
import {Menu} from '../../../../ui-components/menu/Menu'
import {MenuDivider} from '../../../../ui-components/menu/MenuDivider'
import {MenuButton} from '../../../../ui-components/menuButton/MenuButton'
import {MenuItem} from '../../../../ui-components/menuItem/MenuItem'
import {StudioCard} from '../../../astryx'
import {ContextMenuButton} from '../ContextMenuButton'

const TONES: StateTone[] = ['default', 'primary', 'positive', 'caution', 'critical']
const MODES = ['bleed', 'ghost', 'default'] as const
const SIZES = ['default', 'large'] as const

const STATES = [
  {label: 'resting', props: {}},
  {label: 'selected', props: {selected: true}},
  {label: 'loading', props: {loading: true}},
  {label: 'disabled', props: {disabled: true}},
] as const

const documentMenu = (
  <Menu>
    <MenuItem icon={EditIcon} text="Edit" />
    <MenuItem icon={CopyIcon} text="Duplicate" />
    <MenuItem icon={PublishIcon} text="Publish" />
    <MenuDivider />
    <MenuItem icon={TrashIcon} text="Delete" tone="critical" />
  </Menu>
)

/**
 * The studio's "more actions" trigger: the `ui-components` `Button` with the
 * horizontal-ellipsis icon pinned and a shared localized tooltip ("Show more")
 * supplied by default. It re-exposes `mode` (default `bleed`), `tone`, `size`,
 * `selected`, `loading` and `disabled` from `Button`, and is normally passed
 * as the `button` of a `MenuButton`. Rendered inside `TestWrapper` because the
 * tooltip label resolves through studio i18n.
 */
const meta = {
  title: 'Studio/Context Menu Button',
  component: ContextMenuButton,
  decorators: [
    (Story) => (
      <TestWrapper schemaTypes={[]}>
        <Story />
      </TestWrapper>
    ),
  ],
  parameters: {chromatic: {delay: 300}},
} satisfies Meta<typeof ContextMenuButton>

export default meta
type Story = StoryObj<typeof meta>

/**
 * Every tone, the three modes at both sizes, and the four interaction states.
 * Only the button chrome changes; the ellipsis and tooltip are fixed.
 */
export const AllVariants: Story = {
  render: () => (
    <VStack gap={8}>
      <HStack align="center" gap={3}>
        {TONES.map((tone) => (
          <VStack gap={3} key={tone}>
            <ContextMenuButton tone={tone} />
            <Text
              as="div"
              type="supporting"
              size="xsm"
              color="secondary"
              hasCapsize
              justify="center"
            >
              {tone}
            </Text>
          </VStack>
        ))}
      </HStack>
      <VStack gap={5}>
        {SIZES.map((size) => (
          <HStack align="center" gap={3} key={size}>
            <Text
              as="div"
              type="supporting"
              size="xsm"
              color="secondary"
              hasCapsize
              style={{width: 48}}
            >
              {size}
            </Text>
            {MODES.map((mode) => (
              <VStack gap={3} key={mode}>
                <ContextMenuButton mode={mode} size={size} />
                <Text
                  as="div"
                  type="supporting"
                  size="xsm"
                  color="secondary"
                  hasCapsize
                  justify="center"
                >
                  {mode}
                </Text>
              </VStack>
            ))}
          </HStack>
        ))}
      </VStack>
      <HStack align="center" gap={5}>
        {STATES.map(({label, props}) => (
          <VStack gap={3} key={label}>
            <StudioCard border padding={1} radius={2}>
              <ContextMenuButton {...props} />
            </StudioCard>
            <Text
              as="div"
              type="supporting"
              size="xsm"
              color="secondary"
              hasCapsize
              justify="center"
            >
              {label}
            </Text>
          </VStack>
        ))}
      </HStack>
    </VStack>
  ),
}

/**
 * The usual composition: the trigger at the trailing edge of a list row,
 * opening a document-actions menu through `MenuButton`. The `play` function
 * opens the menu so the snapshot captures the portaled popover.
 */
export const Open: Story = {
  render: () => (
    <HStack align="start" style={{minHeight: 320}}>
      <StudioCard padding={2} radius={2} shadow={1} style={{width: 360}}>
        <HStack align="center" gap={3} paddingInlineStart={2}>
          <VStack gap={2} style={{flex: 1}}>
            <Text
              as="div"
              type="label"
              color="inherit"
              hasCapsize
              maxLines={1}
              hasTruncateTooltip={false}
            >
              Leo Tolstoy
            </Text>
            <Text as="div" type="supporting" size="xsm" color="secondary" hasCapsize>
              Author
            </Text>
          </VStack>
          <MenuButton
            button={<ContextMenuButton />}
            id="context-menu-open"
            menu={documentMenu}
            popover={{portal: true}}
          />
        </HStack>
      </StudioCard>
    </HStack>
  ),
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    // TestWrapper suspends until the mock workspace resolves, so wait for the
    // trigger to mount rather than querying synchronously.
    await userEvent.click(await canvas.findByRole('button', {}, {timeout: 10_000}))
    // The menu portals to document.body
    const body = within(document.body)
    await waitFor(() => expect(body.getByRole('menuitem', {name: 'Delete'})).toBeVisible(), {
      timeout: 3000,
    })
  },
}
