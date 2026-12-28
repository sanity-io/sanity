import {type Meta, type StoryObj} from '@storybook/react-vite'
import {expect, within} from 'storybook/test'

import {FreeTrialButtonStory} from './FreeTrialButtonStory'

/**
 * Chromatic sentinel: free-trial topbar ring (purple vs yellow past 75%) and
 * sidebar labels after the ui5 Icon + Panda CSS overlay. No live countdown.
 */
const meta = {
  title: 'Studio/Free Trial Button',
  component: FreeTrialButtonStory,
} satisfies Meta<typeof FreeTrialButtonStory>

export default meta
type Story = StoryObj<typeof meta>

/** TestWrapper suspends on the mock workspace. */
export const States: Story = {
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    await canvas.findByText('5 days left in trial', {}, {timeout: 5_000})
    await canvas.findByText('Upgrade from free', {}, {timeout: 5_000})
    const topbarButtons = canvas.getAllByRole('button')
    await expect(topbarButtons.length).toBeGreaterThanOrEqual(5)
  },
}
