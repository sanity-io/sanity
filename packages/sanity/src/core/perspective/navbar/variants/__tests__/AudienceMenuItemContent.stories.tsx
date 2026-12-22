import {type Meta, type StoryObj} from '@storybook/react-vite'
import {within} from 'storybook/test'

import {AudienceMenuItemContentStory} from './AudienceMenuItemContentStory'

/**
 * Reuses the in-package harness: an audience row laid out like a release row
 * (mark column, truncating title, trailing icon column, reserved detail-link
 * space). The browser test measures that layout; this story is the Chromatic
 * baseline the measurement test opts out of.
 */
const meta = {
  title: 'Variants/Audience Menu Item Content',
  component: AudienceMenuItemContentStory,
} satisfies Meta<typeof AudienceMenuItemContentStory>

export default meta
type Story = StoryObj<typeof meta>

/** Short title, truncated title, and truncated title with the mismatch icon. */
export const States: Story = {
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    await canvas.findByText('Norwegian market', undefined, {timeout: 5000})
    await canvas.findAllByText(
      'Regional Marketing Launch: plymouth / New / brand-z / rich-customers',
    )
  },
}
