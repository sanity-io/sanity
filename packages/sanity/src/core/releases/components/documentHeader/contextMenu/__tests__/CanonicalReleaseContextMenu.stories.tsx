import {type Meta, type StoryObj} from '@storybook/react-vite'
import {expect, waitFor, within} from 'storybook/test'

import {CanonicalReleaseContextMenuStory} from './CanonicalReleaseContextMenuStory'

/**
 * Chromatic sentinel: the published/draft chip context menu after the
 * Spinner migration. Pins the loading spinner sitting in the menu, View
 * release, the closed Copy version to group, Discard version, and the
 * published chip with no discard row. Nested copy-to flyouts stay closed
 * so relative dates never reach the snapshot.
 */
const meta = {
  title: 'Releases/Canonical Context Menu',
  component: CanonicalReleaseContextMenuStory,
  parameters: {chromatic: {pauseAnimationAtEnd: true}},
} satisfies Meta<typeof CanonicalReleaseContextMenuStory>

export default meta
type Story = StoryObj<typeof meta>

export const States: Story = {
  // TestWrapper suspends on the mock workspace; wait for the four menus so
  // Chromatic does not archive the Suspense fallback. Repeated locale
  // strings need findAllBy / getAllBy, not findByText.
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    const groups = await canvas.findAllByTestId(
      'copy-version-to-release-button-group',
      {},
      {timeout: 5_000},
    )
    await expect(groups).toHaveLength(4)
    await waitFor(async () => {
      await expect(canvas.getAllByText('View release')).toHaveLength(3)
      await expect(canvas.getAllByText('Discard version')).toHaveLength(3)
    })
  },
}
