import {type Meta, type StoryObj} from '@storybook/react-vite'
import {userEvent, within} from 'storybook/test'

import {VariantSetChromeStory} from './VariantSetChromeStory'

/**
 * Chromatic sentinel: inventory header padding, VariantSet subgrid, header
 * muted band, open-version blue, blocked lock, and the pending ghost outline
 * after the Panda CSS inventory migration. Play hovers the open Draft row so
 * its rest-hidden checkbox is in the snapshot. No relative dates.
 */
const meta = {
  title: 'Document Group Inventory/Variant Set',
  component: VariantSetChromeStory,
} satisfies Meta<typeof VariantSetChromeStory>

export default meta
type Story = StoryObj<typeof meta>

export const States: Story = {
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    await canvas.findByText('Article', {}, {timeout: 5_000})
    await canvas.findByTestId('current-row', {}, {timeout: 5_000})
    await canvas.findByTestId('selection-lock', {}, {timeout: 5_000})
    await userEvent.hover(canvas.getByTestId('current-row'))
  },
}
