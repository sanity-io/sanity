import {type Meta, type StoryObj} from '@storybook/react-vite'
import {expect, waitFor, within} from 'storybook/test'

import {ScheduledDraftContextMenuStory} from './ScheduledDraftContextMenuStory'

/**
 * Chromatic sentinel: the scheduled-draft chip context menu. Pins Publish
 * now, Pause to edit (absent on a paused cardinality-one draft), View
 * scheduled drafts, the closed Copy version to group, and Delete schedule
 * including the disabled critical row. Nested copy-to flyouts stay closed
 * so relative dates never reach the snapshot.
 */
const meta = {
  title: 'Releases/Scheduled Draft Context Menu',
  component: ScheduledDraftContextMenuStory,
} satisfies Meta<typeof ScheduledDraftContextMenuStory>

export default meta
type Story = StoryObj<typeof meta>

export const States: Story = {
  // TestWrapper suspends on the mock workspace; wait for the four menus so
  // Chromatic does not archive the Suspense fallback. Repeated locale
  // strings need findAllBy / getAllBy, not findByText.
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    const viewLinks = await canvas.findAllByText('View scheduled drafts', {}, {timeout: 5_000})
    await expect(viewLinks).toHaveLength(4)
    await waitFor(async () => {
      await expect(canvas.getAllByText('Publish now')).toHaveLength(2)
      await expect(canvas.getAllByText('Pause to edit')).toHaveLength(1)
      await expect(canvas.getAllByText('Delete schedule')).toHaveLength(3)
      await expect(canvas.getAllByText('Copy version to')).toHaveLength(2)
    })
  },
}
