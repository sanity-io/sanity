import {type Meta, type StoryObj} from '@storybook/react-vite'
import {expect, within} from 'storybook/test'

import {ConfirmDeleteDialogStylesStory} from './ConfirmDeleteDialogStylesStory'

/**
 * Chromatic sentinel: inventory confirm-delete dialog chrome after the Panda
 * CSS and ui5 Flex/Box/Text migration. Other-reference footer, collapsed vs
 * expanded cross-dataset details (chevron rotation), and the table +
 * DocumentIdFlex min height. Tooltips stay closed.
 */
const meta = {
  title: 'Document Group Inventory/Confirm Delete Dialog Styles',
  component: ConfirmDeleteDialogStylesStory,
} satisfies Meta<typeof ConfirmDeleteDialogStylesStory>

export default meta
type Story = StoryObj<typeof meta>

/** TestWrapper suspends on the mock workspace. */
export const States: Story = {
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    const hidden = await canvas.findAllByText('3 other references not shown', {}, {timeout: 5_000})
    await expect(hidden).toHaveLength(2)
    await canvas.findByText('Project ID', {}, {timeout: 5_000})
    await canvas.findByText('doc-hero', {}, {timeout: 5_000})
    const details = await canvas.findAllByTestId('cross-dataset-references', {}, {timeout: 5_000})
    await expect(details).toHaveLength(2)
    await expect(details.filter((node) => node.hasAttribute('open'))).toHaveLength(1)
  },
}
