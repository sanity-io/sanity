import {type Meta, type StoryObj} from '@storybook/react-vite'
import {within} from 'storybook/test'

import {DiffStringStory} from './DiffStringStory'

/**
 * Chromatic sentinel: review-changes string segments (unchanged / removed /
 * added) and the StringFieldDiff pre-wrap wrapper after the ui5 Text
 * migration. Tooltips stay closed.
 */
const meta = {
  title: 'Field/String Diff',
  component: DiffStringStory,
} satisfies Meta<typeof DiffStringStory>

export default meta
type Story = StoryObj<typeof meta>

/** TestWrapper suspends on the mock workspace. */
export const States: Story = {
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    await canvas.findByText('world', {}, {timeout: 5_000})
    await canvas.findByText('there', {}, {timeout: 5_000})
    await canvas.findByText('A short title', {}, {timeout: 5_000})
  },
}
