import {expect} from '@playwright/test'

import {expectPublishedStatus} from '../../helpers/documentStatusAssertions'
import {test} from '../../studio-test'

test(`it is possible to discard changes if a changed document has no published version`, async ({
  page,
  createDraftDocument,
}) => {
  await createDraftDocument('/content/book')

  const titleInput = page.getByTestId('field-title').getByTestId('string-input')
  const actionMenuButton = page.getByTestId('action-menu-button')
  const discardChangesButton = page.getByTestId('action-Discardchanges')
  const deleteButton = page.getByTestId('action-Delete')
  const confirmButton = page.getByTestId('confirm-button')

  await titleInput.fill('This is a book')

  await actionMenuButton.click()
  await expect(deleteButton).toBeEnabled()
  await expect(discardChangesButton).toBeEnabled()
  await discardChangesButton.click()
  await confirmButton.click()
  await expect(
    page.getByText(
      'All changes has now been discarded. The discarded draft can still be recovered from history',
    ),
  ).toBeVisible()
})

test(`is possible to discard changes if a changed document has a published version`, async ({
  page,
  createDraftDocument,
}) => {
  await createDraftDocument('/content/book')

  const titleInput = page.getByTestId('field-title').getByTestId('string-input')
  const publishButton = page.getByTestId('action-publish')
  const actionMenuButton = page.getByTestId('action-menu-button')
  const discardChangesButton = page.getByTestId('action-Discardchanges')
  const paneFooterDocumentStatusPulse = page.getByTestId('pane-footer-document-status-pulse')
  const paneFooterDocumentStatus = page.getByTestId('pane-footer-document-status')

  await titleInput.fill('This is a book')
  // Wait for the document to finish saving
  await expect(paneFooterDocumentStatusPulse).toBeHidden()

  // Wait for the document to be publishable
  await expect(publishButton).toBeEnabled({timeout: 30_000})
  await publishButton.click()
  // Wait for the document to be published.
  await expectPublishedStatus(paneFooterDocumentStatus)

  await titleInput.fill('This is not a book')

  await actionMenuButton.click()
  await expect(discardChangesButton).toBeEnabled()
})

test(`displays the published document state after discarding changes`, async ({
  page,
  createDraftDocument,
}) => {
  await createDraftDocument('/content/book')

  const titleInput = page.getByTestId('field-title').getByTestId('string-input')
  const publishButton = page.getByTestId('action-publish')
  const actionMenuButton = page.getByTestId('action-menu-button')
  const discardChangesButton = page.getByTestId('action-Discardchanges')
  const confirmButton = page.getByTestId('confirm-button')
  const paneFooterDocumentStatusPulse = page.getByTestId('pane-footer-document-status-pulse')
  const paneFooterDocumentStatus = page.getByTestId('pane-footer-document-status')

  await titleInput.fill('This is a book')
  // Wait for the document to finish saving
  await expect(paneFooterDocumentStatusPulse).toBeHidden()

  // Wait for the document to be publishable
  await expect(publishButton).toBeEnabled()
  await publishButton.click()
  // Wait for the document to be published.
  await expectPublishedStatus(paneFooterDocumentStatus)

  // Change the title.
  await titleInput.fill('This is not a book')
  // Wait for the document to finish saving
  await expect(paneFooterDocumentStatusPulse).toBeHidden()

  // Discard the change.
  await actionMenuButton.click()
  await discardChangesButton.click()
  await expect(confirmButton).toBeVisible()
  await confirmButton.click()

  // Ensure the initial title is displayed.
  await expect(titleInput).toHaveValue('This is a book')
})

test(`does not compare with the discarded draft in review changes`, async ({
  page,
  sanityClient,
  _testContext,
}) => {
  const id = _testContext.getUniqueDocumentId()
  await sanityClient.createOrReplace({_id: `drafts.${id}`, _type: 'book', title: 'First title'})
  // Without an edit, the creation of the draft and its publish have the same revision
  await sanityClient.patch(`drafts.${id}`).set({title: 'Published title'}).commit()
  await sanityClient.withConfig({apiVersion: '2025-02-19'}).action({
    actionType: 'sanity.action.document.publish',
    draftId: `drafts.${id}`,
    publishedId: id,
  })
  await sanityClient.createOrReplace({_id: `drafts.${id}`, _type: 'book', title: 'Draft title'})

  await page.goto(
    `/content/book;${id},inspect=sanity%2Fstructure%2Fhistory,changesInspectorTab=review`,
  )
  const reviewChanges = page.locator('#review-panel')
  await expect(reviewChanges).toContainText('Draft title')

  await page.getByTestId('action-menu-button').click()
  await page.getByTestId('action-Discardchanges').click()
  await page.getByTestId('confirm-button').click()

  await expect(reviewChanges).toContainText('There are no changes')
  await expect(reviewChanges).not.toContainText('Draft title')
  // The discarded draft is not selected as the revision to compare with
  await expect(reviewChanges.getByTestId('timeline-menu-open-button').nth(1)).toHaveText(
    'Latest revision',
  )

  await page.locator('#history-tab').click()
  const historyPanel = page.locator('#history-panel')
  await expect(historyPanel.getByTestId('timeline-item-button').first()).toContainText('Discarded')
  await expect(historyPanel.locator('[data-ui="timelineItem"][data-pressed]')).toContainText(
    'Published',
  )
})
