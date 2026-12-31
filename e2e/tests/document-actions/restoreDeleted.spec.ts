import {expect} from '@playwright/test'

import {test} from '../../studio-test'

const TITLE = 'Restore me'

const DOCUMENTS = [
  {
    name: 'a singleton',
    path: () => '/content/singletonSettings',
    getId: () => 'singletonSettings',
    type: 'singletonSettings',
    field: 'siteTitle',
  },
  {
    name: 'a document opened from a document list',
    path: (id: string) => `/content/author;${id}`,
    getId: (uniqueId: string) => uniqueId,
    type: 'author',
    field: 'name',
  },
]

test.describe('restoring the most recent revision of a deleted document', () => {
  for (const {name, path, getId, type, field} of DOCUMENTS) {
    test(
      `restores ${name}`,
      {
        annotation: {
          type: 'issue',
          description: 'https://github.com/sanity-io/sanity/issues/17579',
        },
      },
      async ({page, sanityClient, _testContext}) => {
        const id = getId(_testContext.getUniqueDocumentId())
        const draftId = `drafts.${id}`
        _testContext.addId(id)

        await sanityClient.createOrReplace({_id: draftId, _type: type, [field]: 'First title'})
        await sanityClient
          .patch(draftId)
          .set({[field]: TITLE})
          .commit()
        await sanityClient.delete(draftId)

        await page.goto(path(id))
        const banner = page.getByTestId('deleted-document-banner')
        await expect(banner).toBeVisible()

        // The deleted document shows what restoring it brings back
        const input = page.getByTestId(`field-${field}`).getByTestId('string-input')
        await expect(input).toHaveValue(TITLE)

        // The restore starts by fetching the last revision. Slowing that request down makes sure it
        // is still pending when the click has been handled, however fast the API responds.
        await page.route('**/data/history/**lastRevision=true**', async (route) => {
          await new Promise((resolve) => setTimeout(resolve, 2_000))
          await route.continue()
        })
        await banner.getByRole('button', {name: 'Restore most recent revision'}).click()

        await expect
          .poll(async () => (await sanityClient.getDocument(draftId))?.[field])
          .toBe(TITLE)
        await expect(input).toHaveValue(TITLE)
        await expect(banner).not.toBeVisible()
      },
    )
  }

  test('shows the last revision of a document that was published before', async ({
    page,
    sanityClient,
    _testContext,
  }) => {
    const id = _testContext.getUniqueDocumentId()
    const draftId = `drafts.${id}`
    const actionsClient = sanityClient.withConfig({apiVersion: '2025-02-19'})
    await sanityClient.createOrReplace({_id: draftId, _type: 'author', name: TITLE})
    await actionsClient.action({
      actionType: 'sanity.action.document.publish',
      draftId,
      publishedId: id,
    })
    await actionsClient.action({
      actionType: 'sanity.action.document.unpublish',
      draftId,
      publishedId: id,
    })
    await sanityClient.delete(draftId)

    await page.goto(`/content/author;${id}`)
    await expect(page.getByTestId('deleted-document-banner')).toBeVisible()
    await expect(page.getByTestId('field-name').getByTestId('string-input')).toHaveValue(TITLE)
  })

  test('does not show the deleted published version of a document that has a draft', async ({
    page,
    sanityClient,
    _testContext,
  }) => {
    const id = _testContext.getUniqueDocumentId()
    const draftId = `drafts.${id}`
    const actionsClient = sanityClient.withConfig({apiVersion: '2025-02-19'})
    await sanityClient.createOrReplace({_id: draftId, _type: 'author', name: TITLE})
    await actionsClient.action({
      actionType: 'sanity.action.document.publish',
      draftId,
      publishedId: id,
    })
    await actionsClient.action({
      actionType: 'sanity.action.document.delete',
      publishedId: id,
      includeDrafts: [],
    })

    await page.goto(`/content/author;${id}?perspective=published`)
    const banner = page.getByTestId('deleted-document-banner')
    const input = page.getByTestId('field-name').getByTestId('string-input')
    // Nothing exists yet, so the last revision shows in this perspective too
    await expect(banner).toBeVisible()
    await expect(input).toHaveValue(TITLE)

    await banner.getByRole('button', {name: 'Restore most recent revision'}).click()

    // The restore brings back a draft, and the published version is still missing
    await expect.poll(async () => (await sanityClient.getDocument(draftId))?.name).toBe(TITLE)
    await expect(banner).not.toBeVisible()
    await expect(input).toHaveValue('')
  })
})
