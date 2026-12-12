import {type Meta, type StoryObj} from '@storybook/react-vite'
import {expect, within} from 'storybook/test'

import {PaneMenuButtonItemStory} from './PaneMenuButtonItemStory'

/**
 * Chromatic sentinel: pane action-menu Eyebrow group titles after the
 * Label to ui5 Eyebrow swap. Selected, disabled, hotkeys, and critical
 * rows. Nested flyouts stay closed.
 */
const meta = {
  title: 'Structure/Pane Menu Button Item',
  component: PaneMenuButtonItemStory,
} satisfies Meta<typeof PaneMenuButtonItemStory>

export default meta
type Story = StoryObj<typeof meta>

export const States: Story = {
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    // TestWrapper suspends on the mock workspace; wait for the Eyebrow.
    const titles = await canvas.findAllByText('Display options', {}, {timeout: 5_000})
    await expect(titles).toHaveLength(2)
    // ui5 Eyebrow (and Text) fail `toBeVisible()` — assert presence only.
    canvas.getByText('Document actions')
    canvas.getByText('More views')
    await expect(canvas.getAllByText('List view')).toHaveLength(2)
  },
}
