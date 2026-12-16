import {type Meta, type StoryObj} from '@storybook/react-vite'
import {expect, userEvent, within} from 'storybook/test'

import {CommentsListItemContextMenuStory} from './CommentsListItemContextMenuStory'

/**
 * Chromatic sentinel: comments-v2 list-item action toolbar after the ui5
 * Flex migration. Parent open/resolved, reply, read-only, and the
 * authorless Delete menu. Closed tooltips besides that one play-opened menu.
 */
const meta = {
  title: 'Comments (v2)/List Item Context Menu',
  component: CommentsListItemContextMenuStory,
} satisfies Meta<typeof CommentsListItemContextMenuStory>

export default meta
type Story = StoryObj<typeof meta>

export const States: Story = {
  parameters: {chromatic: {delay: 300}},
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    const resolveButtons = await canvas.findAllByLabelText(
      'Mark comment as resolved',
      {},
      {timeout: 5_000},
    )
    await expect(resolveButtons).toHaveLength(3)
    await expect(canvas.getAllByLabelText('Re-open')).toHaveLength(1)
    await expect(canvas.getAllByLabelText('Open comment actions menu')).toHaveLength(5)

    const authorless = canvas.getByTestId('authorless-comment-actions')
    await userEvent.click(within(authorless).getByLabelText('Open comment actions menu'))
    const body = within(document.body)
    const deleteItem = await body.findByRole('menuitem', {name: 'Delete comment'}, {timeout: 5_000})
    await expect(deleteItem).toBeVisible()
    await expect(body.getByRole('menuitem', {name: 'Copy link to comment'})).toBeVisible()
  },
}
