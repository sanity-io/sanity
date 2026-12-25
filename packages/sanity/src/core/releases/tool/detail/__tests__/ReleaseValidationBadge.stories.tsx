import {type Meta, type StoryObj} from '@storybook/react-vite'
import {within} from 'storybook/test'

import {ReleaseValidationBadgeStory} from './ReleaseValidationBadgeStory'

/**
 * Chromatic sentinel: release properties validation status (empty /
 * validating / valid / errors) after the ui5 Text migration. Locale
 * strings only.
 */
const meta = {
  title: 'Releases/Validation Badge',
  component: ReleaseValidationBadgeStory,
} satisfies Meta<typeof ReleaseValidationBadgeStory>

export default meta
type Story = StoryObj<typeof meta>

/** TestWrapper suspends on the mock workspace. */
export const States: Story = {
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    await canvas.findByText('No documents', {}, {timeout: 5_000})
    await canvas.findByText('Validating', {}, {timeout: 5_000})
    await canvas.findByText('Valid', {}, {timeout: 5_000})
    await canvas.findByText('Errors', {}, {timeout: 5_000})
  },
}
