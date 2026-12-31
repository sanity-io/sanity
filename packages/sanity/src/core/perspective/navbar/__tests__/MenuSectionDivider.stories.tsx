import {type Meta, type StoryObj} from '@storybook/react-vite'
import {within} from 'storybook/test'

import {MenuSectionDividerStory} from './MenuSectionDividerStory'

/**
 * Chromatic sentinel: the 1px rule between perspective-menu groups after the
 * Panda CSS migration. Start vs end placement; fixture MenuItem copy.
 */
const meta = {
  title: 'Perspective/Menu Section Divider',
  component: MenuSectionDividerStory,
} satisfies Meta<typeof MenuSectionDividerStory>

export default meta
type Story = StoryObj<typeof meta>

export const States: Story = {
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    await canvas.findAllByRole('menuitem', {name: 'Published'}, {timeout: 5_000})
  },
}
