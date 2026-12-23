import {type Meta, type StoryObj} from '@storybook/react-vite'
import {expect, within} from 'storybook/test'

import {DocumentBannerStory} from './DocumentBannerStory'

/**
 * Reuses the in-package harness: Box padding and card tones on the shared
 * document-pane Banner after the ui5 Box migration, plus variant/release
 * chips in banner copy.
 */
const meta = {
  title: 'Structure/Document Banner',
  component: DocumentBannerStory,
} satisfies Meta<typeof DocumentBannerStory>

export default meta
type Story = StoryObj<typeof meta>

/** TestWrapper suspends on the mock workspace. */
export const States: Story = {
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    const actions = await canvas.findAllByRole('button', {name: 'Review'}, {timeout: 5_000})
    await expect(actions).toHaveLength(5)
    const chips = await canvas.findAllByTestId('variant-banner-variant-chip', {}, {timeout: 5_000})
    await expect(chips).toHaveLength(2)
    await canvas.findByText('Spring launch', {}, {timeout: 5_000})
    await canvas.findByText('Drafts', {}, {timeout: 5_000})
  },
}
