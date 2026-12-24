import {type Meta, type StoryObj} from '@storybook/react-vite'
import {expect, within} from 'storybook/test'

import {DeployStudioCommandStory} from './DeployStudioCommandStory'

/**
 * Chromatic sentinel: the register-studio command block (ui5 Flex wrap plus
 * Sanity UI Card) at a wide width and a narrow wrap. Fixture URL only.
 */
const meta = {
  title: 'Studio/Deploy Studio Command',
  component: DeployStudioCommandStory,
} satisfies Meta<typeof DeployStudioCommandStory>

export default meta
type Story = StoryObj<typeof meta>

export const States: Story = {
  // TestWrapper suspends on the mock workspace. Wait for both copy buttons
  // rather than `toBeVisible()` on ui5 Text.
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    const buttons = await canvas.findAllByRole('button', {name: 'Copy command'}, {timeout: 5_000})
    await expect(buttons).toHaveLength(2)
  },
}
