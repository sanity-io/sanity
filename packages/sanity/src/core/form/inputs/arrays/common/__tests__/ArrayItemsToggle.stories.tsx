import {type Meta, type StoryObj} from '@storybook/react-vite'
import {within} from 'storybook/test'

import {ArrayItemsToggleStory} from './ArrayItemsToggleStory'

/**
 * Chromatic sentinel: array show-all / show-fewer control after the Panda CSS
 * migration. Collapsed stretches 1px border-color rules around “Show all 12
 * items”; expanded swaps the chevron and “Show fewer items”.
 */
const meta = {
  title: 'Inputs/Array Items Toggle',
  component: ArrayItemsToggleStory,
} satisfies Meta<typeof ArrayItemsToggleStory>

export default meta
type Story = StoryObj<typeof meta>

export const States: Story = {
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    await canvas.findByRole('button', {name: 'Show all 12 items'}, {timeout: 5_000})
    await canvas.findByRole('button', {name: 'Show fewer items'})
  },
}
