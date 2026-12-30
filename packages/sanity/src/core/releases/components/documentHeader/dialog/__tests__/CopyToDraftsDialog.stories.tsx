import {type Meta, type StoryObj} from '@storybook/react-vite'
import {expect, waitFor, within} from 'storybook/test'

import {CopyToDraftsDialogStory} from './CopyToDraftsDialogStory'

/**
 * Chromatic sentinel: copy-to-draft override dialog after the ui5 Text
 * migration. Product copy and footer; idle only.
 */
const meta = {
  title: 'Releases/Copy To Drafts Dialog',
  component: CopyToDraftsDialogStory,
} satisfies Meta<typeof CopyToDraftsDialogStory>

export default meta
type Story = StoryObj<typeof meta>

// TestWrapper suspends on the mock workspace and Storybook resolves render
// on the first commit, so wait for the dialog before touching focus.
// @sanity/ui Dialog then deterministically focuses its first focusable
// descendant; blur it so the snapshot is about layout, not a focus ring.
async function settleDialog() {
  const body = within(document.body)
  await waitFor(() => expect(body.getByRole('dialog')).toBeVisible(), {timeout: 5000})
  await waitFor(() => expect(document.activeElement).not.toBe(document.body))
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
}

export const Idle: Story = {
  play: async () => {
    await settleDialog()
    const dialog = within(document.body).getByRole('dialog', {name: 'Draft version already exists'})
    await expect(within(dialog).getByRole('button', {name: 'Yes, override Draft'})).toBeEnabled()
    await expect(within(dialog).getByRole('button', {name: 'Cancel'})).toBeEnabled()
  },
}
