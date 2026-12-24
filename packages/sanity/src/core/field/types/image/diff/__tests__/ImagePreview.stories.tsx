import {type Meta, type StoryObj} from '@storybook/react-vite'
import {within} from 'storybook/test'

import {ImagePreviewStory} from './ImagePreviewStory'

/**
 * Chromatic sentinel: review-changes image-diff empty placeholder after the
 * ui5 Flex migration. Static locale string; no asset fetch.
 */
const meta = {
  title: 'Field/Image Preview',
  component: ImagePreviewStory,
} satisfies Meta<typeof ImagePreviewStory>

export default meta
type Story = StoryObj<typeof meta>

/** TestWrapper suspends on the mock workspace. */
export const States: Story = {
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    await canvas.findByText('(no image)', {}, {timeout: 5_000})
  },
}
