import {type Meta, type StoryObj} from '@storybook/react-vite'
import {expect, within} from 'storybook/test'

import {StringDiffSegmentsStory} from './StringDiffSegmentsStory'

/**
 * Chromatic sentinel: string-diff `del`/`ins` decorations after the Panda
 * CSS migration — strike-through via `data-text`, and inserted-segment
 * bleed tones (none / drafts / published).
 */
const meta = {
  title: 'Form/String Diff Segments',
  component: StringDiffSegmentsStory,
} satisfies Meta<typeof StringDiffSegmentsStory>

export default meta
type Story = StoryObj<typeof meta>

export const States: Story = {
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    await canvas.findByText('new title', {}, {timeout: 5_000})
    await canvas.findByText('draft title', {}, {timeout: 5_000})
    await canvas.findByText('published title', {}, {timeout: 5_000})
    await expect(canvasElement.querySelector('[data-text="old title"]')).not.toBeNull()
  },
}
