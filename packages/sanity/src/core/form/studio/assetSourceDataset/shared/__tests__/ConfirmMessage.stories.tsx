import {type Meta, type StoryObj} from '@storybook/react-vite'
import {expect, within} from 'storybook/test'

import {ConfirmMessageStory} from './ConfirmMessageStory'

/**
 * Chromatic sentinel: asset-delete confirm vs in-use caution after the ui5
 * Flex/Grid migration. File assets only; no image preview, no network.
 */
const meta = {
  title: 'Inputs/Asset Delete Confirm',
  component: ConfirmMessageStory,
} satisfies Meta<typeof ConfirmMessageStory>

export default meta
type Story = StoryObj<typeof meta>

/** TestWrapper suspends on the mock workspace. */
export const States: Story = {
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    await canvas.findByText('brief.pdf', {}, {timeout: 5_000})
    await canvas.findByText('Are you sure?', {exact: false}, {timeout: 5_000})
    const inUse = await canvas.findAllByText(
      'cannot be deleted because',
      {exact: false},
      {
        timeout: 5_000,
      },
    )
    await expect(inUse).toHaveLength(2)
  },
}
