import {type Meta, type StoryObj} from '@storybook/react-vite'
import {within} from 'storybook/test'

import {CommentsOnboardingPopoverStory} from './CommentsOnboardingPopoverStory'

/**
 * Chromatic sentinel for the comments-v2 onboarding popover: ui5 stack, 280px
 * max width, and the delayed CSS fade-in. Play waits for locale copy.
 */
const meta = {
  title: 'Comments (v2)/Onboarding',
  component: CommentsOnboardingPopoverStory,
  parameters: {chromatic: {delay: 800}},
} satisfies Meta<typeof CommentsOnboardingPopoverStory>

export default meta
type Story = StoryObj<typeof meta>

export const Open: Story = {
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    await canvas.findByRole('button', {name: 'Comments'}, {timeout: 5_000})
    const body = within(document.body)
    await body.findByText('Document fields now have comments', {}, {timeout: 5_000})
    await body.findByRole('button', {name: 'Got it'}, {timeout: 5_000})
  },
}
