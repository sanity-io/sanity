import {type Meta, type StoryObj} from '@storybook/react-vite'
import {expect, within} from 'storybook/test'

import {ReleasesEmptyStateStory} from './ReleasesEmptyStateStory'

/**
 * Chromatic sentinel: releases overview, scheduled-drafts overview, and
 * table-row empty states after the ui5 Flex migration. Inline SVG
 * illustration; static locale copy.
 */
const meta = {
  title: 'Releases/Empty States',
  component: ReleasesEmptyStateStory,
} satisfies Meta<typeof ReleasesEmptyStateStory>

export default meta
type Story = StoryObj<typeof meta>

/** TestWrapper suspends on the mock workspace. */
export const States: Story = {
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    const titles = await canvas.findAllByTestId('no-releases-info-text', {}, {timeout: 5_000})
    await expect(titles).toHaveLength(3)
    const releaseHeadings = await canvas.findAllByText('Releases', {}, {timeout: 5_000})
    await expect(releaseHeadings).toHaveLength(2)
    await canvas.findByText('Scheduled Drafts', {}, {timeout: 5_000})
    await canvas.findByText('No documents in this release', {}, {timeout: 5_000})
    const docsLinks = await canvas.findAllByText('Documentation', {}, {timeout: 5_000})
    await expect(docsLinks).toHaveLength(2)
    await canvas.findByText('Learn about scheduling', {}, {timeout: 5_000})
  },
}
