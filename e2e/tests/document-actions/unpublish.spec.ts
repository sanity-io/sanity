import {expect} from '@playwright/test'

import {
  closeDocumentGroupInventory,
  getDocumentGroupInventory,
  openDocumentGroupInventory,
} from '../../helpers/documentGroupInventory'
import {
  expectCreatedOrEditedStatus,
  expectPublishedStatus,
  expectUnpublishedStatus,
} from '../../helpers/documentStatusAssertions'
import {test} from '../../studio-test'

test(`should be able to unpublish a published document`, async ({page, createDraftDocument}) => {
  /** publish initial action */
  const titleA = 'Title A'

  const documentStatus = page.getByTestId('pane-footer-document-status')
  const publishButton = page.getByTestId('action-publish')
  const unpublishButton = page.getByTestId('action-unpublish')
  const titleInput = page.getByTestId('field-title').getByTestId('string-input')

  const unpublishModal = page
    .getByTestId('document-panel-portal')
    .locator('div')
    .filter({hasText: 'Unpublish document?Are you'})
    .nth(1)

  await createDraftDocument('/content/book')
  await titleInput.fill(titleA)
  // Wait for the document to finish saving (may show Created or Edited depending on timing)
  await expectCreatedOrEditedStatus(documentStatus)

  // Wait for the document to be published.
  await publishButton.click()
  await expectPublishedStatus(documentStatus)

  const inventory = getDocumentGroupInventory(page)

  const publishedVariant = inventory
    .locator('[data-variant-set="Published"]')
    .getByRole('button', {name: 'Default', exact: true})

  const draftVariant = inventory
    .locator('[data-variant-set="Draft"]')
    .getByRole('button', {name: 'Default', exact: true})

  // Open the inventory and switch to the published variant.
  await openDocumentGroupInventory(page)
  await expect(publishedVariant).toBeVisible()
  await publishedVariant.click()

  // Close the inventory, so the navigation below starts from a pane without an open inspector.
  await closeDocumentGroupInventory(page)

  await expect(unpublishButton).toBeVisible()
  await unpublishButton.click()

  await expect(unpublishModal).toBeVisible({timeout: 4_000})
  await page.getByTestId('confirm-button').click()

  // The published document is gone, so the studio switches to the draft created from it.
  await expect(page).not.toHaveURL(/[?&]perspective=/)
  await expect(titleInput).toHaveValue(titleA)
  await expect(titleInput).toBeEditable()
  await expect(unpublishButton).not.toBeVisible()
  await expectUnpublishedStatus(documentStatus)

  // Once unpublished, the published variant no longer exists, so it's removed from the inventory.
  await openDocumentGroupInventory(page)
  await expect(publishedVariant).toBeHidden()

  // Switch to the draft variant and confirm the document is unpublished.
  await expect(draftVariant).toBeVisible()
  await draftVariant.click()

  await expectUnpublishedStatus(documentStatus)
})
