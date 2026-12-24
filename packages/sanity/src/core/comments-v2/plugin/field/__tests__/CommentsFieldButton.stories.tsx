import {type Meta, type StoryObj} from '@storybook/react-vite'
import {expect, within} from 'storybook/test'

import {CommentsFieldButtonStory} from './CommentsFieldButtonStory'

/**
 * Chromatic sentinel: comments-v2 field-count control (1, 5, 9+) after the
 * panda content-stack class and ui5 Flex / Icon / Text migration. Tooltips
 * stay closed.
 */
const meta = {
  title: 'Comments (v2)/Field Button',
  component: CommentsFieldButtonStory,
} satisfies Meta<typeof CommentsFieldButtonStory>

export default meta
type Story = StoryObj<typeof meta>

export const States: Story = {
  // TestWrapper suspends on the mock workspace. Wait for the three count
  // buttons rather than `toBeVisible()` on ui5 Text.
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    const buttons = await canvas.findAllByRole('button', {name: 'Open comments'}, {timeout: 5_000})
    await expect(buttons).toHaveLength(3)
  },
}
