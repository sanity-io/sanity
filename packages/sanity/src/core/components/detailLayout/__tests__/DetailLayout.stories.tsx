import {type Meta, type StoryObj} from '@storybook/react-vite'
import {within} from 'storybook/test'

import {DetailLayoutStory} from './DetailLayoutStory'

/**
 * Chromatic sentinel: post-migration ui5 releases/variants detail identity
 * (four-line clamp), properties panel, bleed back button, and the top-right
 * action rail. Fixture copy only. Tooltips stay closed.
 */
const meta = {
  title: 'Studio/Detail Layout',
  component: DetailLayoutStory,
} satisfies Meta<typeof DetailLayoutStory>

export default meta
type Story = StoryObj<typeof meta>

/** TestWrapper suspends on the mock workspace. */
export const States: Story = {
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    await canvas.findByText('Summer editorial', {}, {timeout: 5_000})
    await canvas.findByText('Back to all releases', {}, {timeout: 5_000})
    await canvas.findByText('Run release', {}, {timeout: 5_000})
    await canvas.findByText('action rail', {}, {timeout: 5_000})
  },
}
