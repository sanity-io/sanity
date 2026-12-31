import {type Meta, type StoryObj} from '@storybook/react-vite'
import {expect, waitFor, within} from 'storybook/test'

import {DeleteVariantDialogStory} from './DeleteVariantDialogStory'

/**
 * Chromatic sentinel: delete-variant confirm dialog after the ui5 Text
 * migration. Idle footer vs deleting (cancel gone, confirm loading).
 */
const meta = {
  title: 'Variants/Delete Variant Dialog',
  component: DeleteVariantDialogStory,
} satisfies Meta<typeof DeleteVariantDialogStory>

export default meta
type Story = StoryObj<typeof meta>

async function waitForDialog() {
  const body = within(document.body)
  await waitFor(() => expect(body.getByRole('dialog')).toBeVisible(), {timeout: 5_000})
}

async function waitAndBlurDialog() {
  await waitForDialog()
  await waitFor(() => expect(document.activeElement).not.toBe(document.body))
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
}

export const Idle: Story = {
  play: async () => {
    await waitAndBlurDialog()
    const body = within(document.body)
    await expect(
      body.getByRole('dialog', {
        name: 'Are you sure you want to delete this variant definition?',
      }),
    ).toBeVisible()
    body.getByText('This will permanently delete "Alpha audience". This action cannot be undone.')
    body.getByTestId('confirm-button')
  },
}

export const Deleting: Story = {
  args: {isDeleting: true},
  play: async () => {
    await waitForDialog()
    const body = within(document.body)
    await expect(body.getByTestId('confirm-button')).toBeDisabled()
    await expect(body.queryByTestId('cancel-button')).not.toBeInTheDocument()
  },
}
