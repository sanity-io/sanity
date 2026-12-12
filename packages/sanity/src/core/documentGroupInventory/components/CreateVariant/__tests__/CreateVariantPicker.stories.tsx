import {type Meta, type StoryObj} from '@storybook/react-vite'
import {expect, userEvent, within} from 'storybook/test'

import {CreateVariantPickerOpenStory, CreateVariantPickerStory} from './CreateVariantPickerStory'

/**
 * Chromatic sentinel: create-variant picker trigger (ui5 Flex/Box/Text,
 * truncated value, muted chevron) and the open grouped menu (Sanity UI
 * Label section headings). Closed triggers pin height; `Open` plays the
 * menu so the snapshot includes the search field, Has variants / Other
 * variants, and the pressed current choice.
 */
const meta = {
  title: 'Document Group Inventory/Create Variant Picker',
  component: CreateVariantPickerStory,
} satisfies Meta<typeof CreateVariantPickerStory>

export default meta
type Story = StoryObj<typeof meta>

export const Triggers: Story = {}

export const Open: Story = {
  parameters: {chromatic: {delay: 300}},
  render: () => <CreateVariantPickerOpenStory />,
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    // TestWrapper suspends on the mock workspace; wait for the trigger.
    const trigger = await canvas.findByTestId('create-variant-picker-open-button', undefined, {
      timeout: 5_000,
    })
    await userEvent.click(trigger)
    const body = within(document.body)
    const menu = await body.findByTestId('create-variant-picker-open', undefined, {timeout: 3_000})
    await expect(menu).toBeVisible()
    // Closed @sanity/ui menus stay mounted; scope to the opened picker.
    // Section headings are Sanity UI Label (DOM text, not ui5 Text).
    const openMenu = within(menu)
    openMenu.getByText('Has variants')
    openMenu.getByText('Other variants')
    openMenu.getByText('Danish')
  },
}
