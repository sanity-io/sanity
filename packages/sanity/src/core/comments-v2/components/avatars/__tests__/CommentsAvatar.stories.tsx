import {type Meta, type StoryObj} from '@storybook/react-vite'
import {within} from 'storybook/test'

import {CommentsAvatarStory} from './CommentsAvatarStory'

/**
 * Chromatic sentinel: comments-v2 panda avatar ellipse stroke and spacer
 * min-width next to an empty avatar. Initials only; no image fetch.
 */
const meta = {
  title: 'Comments (v2)/Avatar',
  component: CommentsAvatarStory,
} satisfies Meta<typeof CommentsAvatarStory>

export default meta
type Story = StoryObj<typeof meta>

export const States: Story = {
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    await canvas.findByText('AL')
    await canvas.findByText('P')
    await canvas.findByTestId('spacer-avatar')
  },
}
