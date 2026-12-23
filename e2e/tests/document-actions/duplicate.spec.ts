import {expect} from '@playwright/test'

import {test} from '../../studio-test'

const NAME = 'Duplicate me'

test('a duplicate that failed can be tried again', async ({page, sanityClient, _testContext}) => {
  const id = _testContext.getUniqueDocumentId()
  await sanityClient.createOrReplace({_id: `drafts.${id}`, _type: 'author', name: NAME})

  const nameInput = page.getByTestId('field-name').getByTestId('string-input')
  const actionMenuButton = page.getByTestId('action-menu-button')
  const duplicateAction = page.getByTestId('action-Duplicate')

  await page.goto(`/content/author;${id}`)
  await expect(nameInput).toHaveValue(NAME)

  await page.route(
    '**/data/mutate/**document.duplicate**',
    (route) =>
      route.fulfill({
        status: 403,
        headers: {'access-control-allow-origin': '*'},
        json: {error: {description: 'Simulated failure'}},
      }),
    {times: 1},
  )
  await actionMenuButton.click()
  await duplicateAction.click()
  await expect(page.getByText('An error occurred during duplicate')).toBeVisible()

  await actionMenuButton.click()
  await duplicateAction.click()

  // The duplicate is opened once it exists
  await page.waitForURL(({pathname}) => pathname.includes('/author;') && !pathname.includes(id))
  _testContext.addId(new URL(page.url()).pathname.split(';')[1])
  await expect(nameInput).toHaveValue(NAME)
})
