import {type Meta, type StoryObj} from '@storybook/react-vite'
import {within} from 'storybook/test'

import {ReferenceChromeStory} from './ReferenceChromeStory'

/**
 * Chromatic sentinel: reference value states (unavailable, invalid type,
 * created in place), cross-dataset and global document reference previews,
 * the cross-dataset feature-disabled warning, and ReferenceLinkCard
 * (unresolved vs link vs selected TextWithTone inherit) after the ui5 Flex
 * migration. Fixture data; no preview store.
 */
const meta = {
  title: 'Inputs/Reference Chrome',
  component: ReferenceChromeStory,
} satisfies Meta<typeof ReferenceChromeStory>

export default meta
type Story = StoryObj<typeof meta>

export const States: Story = {
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    await canvas.findByText('Linked author', {}, {timeout: 5_000})
    await canvas.findByText('Selected author', {}, {timeout: 5_000})
  },
}
