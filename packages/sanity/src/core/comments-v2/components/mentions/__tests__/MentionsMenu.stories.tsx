import {type Meta, type StoryObj} from '@storybook/react-vite'
import {expect, within} from 'storybook/test'

import {MentionsMenuStory} from './MentionsMenuStory'

/**
 * Chromatic sentinel: post-migration ui5 comments-v2 mentions empty state and
 * MentionsMenuItem rows (granted vs unauthorized Badge). `doug` is the mock
 * workspace user, so useUser resolves a display name instead of a skeleton.
 */
const meta = {
  title: 'Comments (v2)/Mentions Menu',
  component: MentionsMenuStory,
} satisfies Meta<typeof MentionsMenuStory>

export default meta
type Story = StoryObj<typeof meta>

export const States: Story = {
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    const names = await canvas.findAllByText('Doug', {}, {timeout: 5_000})
    await expect(names).toHaveLength(2)
    await canvas.findByText('Unauthorized')
    await canvas.findByText('No users found')
  },
}
