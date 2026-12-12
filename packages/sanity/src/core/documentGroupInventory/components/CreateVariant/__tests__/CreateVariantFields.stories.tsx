import {type Meta, type StoryObj} from '@storybook/react-vite'
import {userEvent, within} from 'storybook/test'

import {CreateVariantFieldsOpenStory, CreateVariantFieldsStory} from './CreateVariantFieldsStory'

/**
 * Reuses the in-package harness: the Create variant form's Start from and Add
 * to fields after they started grouping like the Variants menu. Pins the field
 * title, info button, version glyphs in the select, truncated values, and the
 * drafts-taken subtitle in the open Add to menu.
 */
const meta = {
  title: 'Document Group Inventory/Create Variant Fields',
  component: CreateVariantFieldsStory,
} satisfies Meta<typeof CreateVariantFieldsStory>

export default meta
type Story = StoryObj<typeof meta>

/** Closed Start from and Add to fields. Play waits for the studio-namespace titles. */
export const Triggers: Story = {
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    // Several Start from / Add to titles share the same locale string.
    await canvas.findAllByText('Start from', undefined, {timeout: 5000})
    await canvas.findAllByText('Add to')
  },
}

/**
 * Open Add to with Drafts disabled and the "Already has a draft" subtitle.
 * Own story so constrainSize has room below the select.
 */
export const Open: Story = {
  render: () => <CreateVariantFieldsOpenStory />,
  parameters: {chromatic: {delay: 300}},
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    const trigger = await canvas.findByTestId('create-variant-target-menu-button', undefined, {
      timeout: 5000,
    })
    await userEvent.click(trigger)
    const menu = await within(document.body).findByTestId('create-variant-target-menu', undefined, {
      timeout: 3000,
    })
    const openMenu = within(menu)
    await openMenu.findByText('Drafts')
    await openMenu.findByText('Already has a draft')
    await openMenu.findByText('active asap Release')
  },
}
