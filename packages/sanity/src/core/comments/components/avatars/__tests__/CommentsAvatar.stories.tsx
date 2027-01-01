import {type Meta, type StoryObj} from '@storybook/react-vite'
import {within} from 'storybook/test'

import {CommentsAvatarStory} from './CommentsAvatarStory'

/**
 * Chromatic sentinel: comments-v1 panda avatar ellipse stroke and spacer
 * min-width next to an empty avatar. Initials only; no image fetch.
 */
const meta = {
  title: 'Comments/Avatar',
  component: CommentsAvatarStory,
} satisfies Meta<typeof CommentsAvatarStory>

export default meta
type Story = StoryObj<typeof meta>

export const States: Story = {
  // TestWrapper suspends on the mock workspace. Wait for initials rather
  // than `toBeVisible()` on ui5 Text.
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    await canvas.findByText('AL', {}, {timeout: 5_000})
    await canvas.findByText('P')
    await canvas.findByTestId('spacer-avatar')
  },
}
