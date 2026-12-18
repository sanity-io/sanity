import {type Meta, type StoryObj} from '@storybook/react-vite'
import {within} from 'storybook/test'

import {CommentInlineHighlightSpanStory} from './CommentInlineHighlightSpanStory'

/**
 * Reuses the in-package harness: comments-v2 panda inline-comment highlight
 * (added / nested / hovered / authoring / idle) in the light scheme.
 */
const meta = {
  title: 'Comments (v2)/Inline Highlight',
  component: CommentInlineHighlightSpanStory,
} satisfies Meta<typeof CommentInlineHighlightSpanStory>

export default meta
type Story = StoryObj<typeof meta>

export const States: Story = {
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    await canvas.findByText('added highlight')
    await canvas.findByText('idle text')
  },
}
