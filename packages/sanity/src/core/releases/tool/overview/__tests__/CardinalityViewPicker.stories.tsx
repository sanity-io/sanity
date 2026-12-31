import {type Meta, type StoryObj} from '@storybook/react-vite'
import {expect, userEvent, waitFor, within} from 'storybook/test'

import {CardinalityViewPickerStory} from './CardinalityViewPickerStory'

/**
 * Chromatic sentinel: releases vs scheduled-drafts labels, then the bleed
 * menu when both views are enabled. Play opens the menu so the selected
 * item is in the snapshot.
 */
const meta = {
  title: 'Releases/Cardinality View Picker',
  component: CardinalityViewPickerStory,
  parameters: {chromatic: {delay: 300}},
} satisfies Meta<typeof CardinalityViewPickerStory>

export default meta
type Story = StoryObj<typeof meta>

/** TestWrapper suspends on the mock workspace. */
export const States: Story = {
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    await canvas.findByText('Scheduled drafts', {}, {timeout: 5_000})
    const menuButton = await canvas.findByRole('button', {name: 'Releases'}, {timeout: 5_000})
    await userEvent.click(menuButton)
    const body = within(document.body)
    await waitFor(() => expect(body.getByRole('menuitem', {name: 'Releases'})), {timeout: 5_000})
    body.getByRole('menuitem', {name: 'Scheduled drafts'})
  },
}
