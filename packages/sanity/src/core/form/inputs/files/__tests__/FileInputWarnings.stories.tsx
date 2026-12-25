import {type Meta, type StoryObj} from '@storybook/react-vite'
import {expect, within} from 'storybook/test'

import {FileInputWarningsStory} from './FileInputWarningsStory'

/**
 * Chromatic sentinel: invalid image/file, stale upload, private-access
 * badge, and ImageAccessPolicy overlay after the ui5 Box migration.
 * Studio i18n only.
 */
const meta = {
  title: 'Inputs/File Input Warnings',
  component: FileInputWarningsStory,
} satisfies Meta<typeof FileInputWarningsStory>

export default meta
type Story = StoryObj<typeof meta>

/** TestWrapper suspends on the mock workspace. */
export const States: Story = {
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    const badges = await canvas.findAllByText('Private asset', {}, {timeout: 5_000})
    await expect(badges).toHaveLength(2)
  },
}
