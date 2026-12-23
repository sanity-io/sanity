import {type Meta, type StoryObj} from '@storybook/react-vite'
import {within} from 'storybook/test'

import {EmptyDiffViewPaneStory} from './EmptyDiffViewPaneStory'

/**
 * Chromatic sentinel: comparison view empty next-side and missing version
 * chrome. ui5 Text/Icon spacing and the centred flex layout.
 */
const meta = {
  title: 'Structure/Empty Diff View Pane',
  component: EmptyDiffViewPaneStory,
} satisfies Meta<typeof EmptyDiffViewPaneStory>

export default meta
type Story = StoryObj<typeof meta>

/** TestWrapper suspends on the mock workspace; wait for both locale strings. */
export const States: Story = {
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    await canvas.findByTestId('diff-view-empty-next', {}, {timeout: 5_000})
    await canvas.findByTestId('diff-view-missing-version', {}, {timeout: 5_000})
    await canvas.findByText('Pick a version above to compare with', {}, {timeout: 5_000})
    await canvas.findByText(
      'This version no longer exists. Pick another one above.',
      {},
      {timeout: 5_000},
    )
  },
}
