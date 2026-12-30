import {type Meta, type StoryObj} from '@storybook/react-vite'
import {within} from 'storybook/test'

import {NoChangesStory} from './NoChangesStory'

/**
 * Chromatic sentinel: review-changes empty pane copy and ui5 Flex gap after
 * the Box/Flex migration. Static locale strings.
 */
const meta = {
  title: 'Field/No Changes',
  component: NoChangesStory,
} satisfies Meta<typeof NoChangesStory>

export default meta
type Story = StoryObj<typeof meta>

/** TestWrapper suspends on the mock workspace. */
export const States: Story = {
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    await canvas.findByText('There are no changes', {}, {timeout: 5_000})
    await canvas.findByText(
      'Edit the document or select an older version in the timeline to see a list of changes appear in this panel.',
      {},
      {timeout: 5_000},
    )
  },
}
