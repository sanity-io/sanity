import {type Meta, type StoryObj} from '@storybook/react-vite'
import {expect, within} from 'storybook/test'

import {DocumentPreviewPresenceStory} from './DocumentPreviewPresenceStory'

/**
 * Chromatic sentinel: document-preview presence AvatarStack (one, two,
 * overflow, list-row without a tooltip, Variants-on hideTitle). Fixture
 * users only; tooltips stay closed.
 */
const meta = {
  title: 'Studio/Document Preview Presence',
  component: DocumentPreviewPresenceStory,
} satisfies Meta<typeof DocumentPreviewPresenceStory>

export default meta
type Story = StoryObj<typeof meta>

export const States: Story = {
  // TestWrapper suspends on the mock workspace. Wait for the stack labels
  // rather than `toBeVisible()` on Sanity UI Text.
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    const one = await canvas.findAllByLabelText(
      'Ada Lovelace is editing this document right now',
      {},
      {timeout: 5_000},
    )
    await expect(one).toHaveLength(3)
    const two = canvas.getAllByLabelText('2 people are editing this document right now')
    await expect(two).toHaveLength(1)
    const overflow = canvas.getAllByLabelText('3 people are editing this document right now')
    await expect(overflow).toHaveLength(1)
  },
}
