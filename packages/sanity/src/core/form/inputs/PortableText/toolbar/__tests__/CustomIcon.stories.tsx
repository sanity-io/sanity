import {type Meta, type StoryObj} from '@storybook/react-vite'
import {within} from 'storybook/test'

import {CustomIconStory} from './CustomIconStory'

/**
 * Chromatic sentinel for the Portable Text toolbar custom-icon box after the
 * Panda CSS migration: idle data-URI vs the selected invert filter. Fixture
 * SVG only — no editor, no schema.
 */
const meta = {
  title: 'Inputs/Portable Text Toolbar/Custom Icon',
  component: CustomIconStory,
} satisfies Meta<typeof CustomIconStory>

export default meta
type Story = StoryObj<typeof meta>

export const IdleAndActive: Story = {
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    await canvas.findByText('idle', {}, {timeout: 5_000})
    await canvas.findByTestId('custom-icon-active-frame', {}, {timeout: 5_000})
  },
}
