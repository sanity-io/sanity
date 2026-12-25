import {type Meta, type StoryObj} from '@storybook/react-vite'
import {expect, within} from 'storybook/test'

import {NoItemsPlaceholderStory} from './NoItemsPlaceholderStory'

/**
 * Chromatic sentinel: empty primitive-array placeholder (default copy
 * and critical tone). Static locale strings.
 */
const meta = {
  title: 'Form/No Items Placeholder',
  component: NoItemsPlaceholderStory,
} satisfies Meta<typeof NoItemsPlaceholderStory>

export default meta
type Story = StoryObj<typeof meta>

/** TestWrapper suspends on the mock workspace. */
export const States: Story = {
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    const labels = await canvas.findAllByText('No items', {}, {timeout: 5_000})
    await expect(labels).toHaveLength(2)
  },
}
