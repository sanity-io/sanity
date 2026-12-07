import {type Meta, type StoryObj} from '@storybook/react-vite'
import {expect, within} from 'storybook/test'

import {CommentReactionsBarStory} from './CommentReactionsBarStory'

/**
 * Chromatic sentinel: comments-v1 reaction chips (emoji + count, selected
 * tone), read-only / upsell add-button, and the ui5 Grid emoji menu.
 * comments-v2 is covered by CommentReactions.browser.test.tsx. Tooltips stay
 * closed.
 */
const meta = {
  title: 'Comments/Reactions Bar',
  component: CommentReactionsBarStory,
} satisfies Meta<typeof CommentReactionsBarStory>

export default meta
type Story = StoryObj<typeof meta>

export const States: Story = {
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    const twos = await canvas.findAllByText('2', {}, {timeout: 5_000})
    await expect(twos).toHaveLength(2)
    const ones = await canvas.findAllByText('1')
    await expect(ones).toHaveLength(2)
    await canvas.findByRole('menuitem', {name: 'React with Heart'})
    await canvas.findByRole('button', {name: 'who reacted'})
  },
}
