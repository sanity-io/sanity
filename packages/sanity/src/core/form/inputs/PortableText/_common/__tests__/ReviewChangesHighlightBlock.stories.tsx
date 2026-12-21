import {type Meta, type StoryObj} from '@storybook/react-vite'
import {expect, within} from 'storybook/test'

import {ReviewChangesHighlightBlockStory} from './ReviewChangesHighlightBlockStory'

/**
 * Chromatic sentinel: Portable Text review-changes highlight overlay after
 * the Panda CSS migration. Default vs fullscreen left inset over fixture
 * copy; the yellow wash uses the avatar token at 20% opacity.
 */
const meta = {
  title: 'Inputs/Portable Text Review Changes Highlight',
  component: ReviewChangesHighlightBlockStory,
} satisfies Meta<typeof ReviewChangesHighlightBlockStory>

export default meta
type Story = StoryObj<typeof meta>

export const States: Story = {
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    const paragraphs = await canvas.findAllByText('Changed paragraph')
    await expect(paragraphs).toHaveLength(2)
  },
}
