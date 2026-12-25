import {type Meta, type StoryObj} from '@storybook/react-vite'
import {within} from 'storybook/test'

import {FieldPreviewsStory} from './FieldPreviewsStory'

/**
 * Reuses the in-package harness: ui5 Box padding on string / number / slug /
 * date review-changes previews, plus boolean switch and checkbox SVGs.
 * Date-only values; no live timestamps.
 */
const meta = {
  title: 'Field/Previews',
  component: FieldPreviewsStory,
} satisfies Meta<typeof FieldPreviewsStory>

export default meta
type Story = StoryObj<typeof meta>

export const States: Story = {
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    await canvas.findByText('A short string value', {}, {timeout: 5_000})
    await canvas.findByText('1280', {}, {timeout: 5_000})
    await canvas.findByText('article-title', {}, {timeout: 5_000})
    await canvas.findByText('2024-06-15', {}, {timeout: 5_000})
  },
}
