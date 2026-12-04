import {type Meta, type StoryObj} from '@storybook/react-vite'
import {expect, waitFor, within} from 'storybook/test'

import {DocumentListPaneContentStory} from './DocumentListPaneContentStory'

/**
 * Chromatic sentinel: document-list pane empty and error states. Pins the
 * ui5 error heading with Retry / Copy error details, and the three empty
 * copy paths. Loading skeletons are not snapshotted.
 */
const meta = {
  title: 'Structure/Document List Pane Content',
  component: DocumentListPaneContentStory,
} satisfies Meta<typeof DocumentListPaneContentStory>

export default meta
type Story = StoryObj<typeof meta>

export const States: Story = {
  // TestWrapper suspends on the mock workspace; wait for unique empty and
  // error copy so Chromatic does not archive the Suspense fallback.
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    await canvas.findByText('Could not fetch list items', {}, {timeout: 5_000})
    await waitFor(async () => {
      await expect(canvas.getByText('No documents of this type')).toBeVisible()
      await expect(canvas.getByText('No matching documents')).toBeVisible()
      await expect(canvas.getByText('No results found')).toBeVisible()
    })
  },
}
