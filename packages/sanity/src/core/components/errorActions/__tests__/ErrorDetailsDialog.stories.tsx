import {type Meta, type StoryObj} from '@storybook/react-vite'
import {expect, waitFor, within} from 'storybook/test'

import {ErrorDetailsDialogStory} from './ErrorDetailsDialogStory'

/**
 * Chromatic sentinel: crash-screen error details dialog after the ui5
 * Box/Flex/Code migration. Footer Copy + Close, pretty-printed fixture
 * JSON. Stack text is pinned so Chromatic does not churn on VM paths.
 */
const meta = {
  title: 'Studio/Error Details Dialog',
  component: ErrorDetailsDialogStory,
} satisfies Meta<typeof ErrorDetailsDialogStory>

export default meta
type Story = StoryObj<typeof meta>

// TestWrapper suspends on the mock workspace and Storybook resolves render
// on the first commit, so wait for the dialog before touching focus.
// Sanity UI Dialog then focuses its first focusable descendant; blur it so
// the snapshot is about layout, not a focus ring.
async function settleDialog() {
  const body = within(document.body)
  await waitFor(() => expect(body.getByRole('dialog')).toBeVisible(), {timeout: 5000})
  await waitFor(() => expect(document.activeElement).not.toBe(document.body))
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
}

export const Details: Story = {
  play: async () => {
    await settleDialog()
    const dialog = within(document.body).getByRole('dialog')
    await expect(within(dialog).getByRole('button', {name: 'Copy to clipboard'})).toBeVisible()
    await expect(within(dialog).getByRole('button', {name: 'Close'})).toBeVisible()
    await within(dialog).findByTestId('error-details')
    await within(dialog).findByText('Could not load document', {exact: false})
  },
}
