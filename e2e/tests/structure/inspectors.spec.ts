import {expect} from '@playwright/test'

import {createUniqueDocument} from '../../helpers/createUniqueDocument'
import {withDefaultClient} from '../../helpers/sanityClient'
import {test} from '../../studio-test'

withDefaultClient((context) => {
  test.describe.skip('sanity/structure: document inspectors', () => {
    test('open and close custom inspector', async ({page}) => {
      await page.goto('/content/input-debug;inspectorsTest;inspectors-test')

      // Click to open inspector
      await page.getByRole('button', {name: 'Custom inspector', exact: true}).click({timeout: 0})

      // Expect button to be selected and inspector to be visible
      await expect(
        page
          .getByRole('button', {name: 'Custom inspector', exact: true})
          .and(page.locator('[data-selected]')),
      ).toBeVisible()
      await expect(page.locator('aside[data-ui="DocumentInspectorPanel"]')).toBeVisible()
      await expect(page.locator('aside[data-ui="DocumentInspectorPanel"] h1')).toContainText(
        'Custom inspector',
      )

      // Click to close inspector
      await page.locator('button[aria-label="Close custom inspector"]').click()

      expect(
        await page
          .getByRole('button', {name: 'Custom inspector', exact: true})
          .evaluate((el) => el.getAttribute('data-selected')),
      ).toBe(null)
    })

    test('open "Validation" inspector', async ({page}) => {
      // create published document
      const uniqueDoc = await createUniqueDocument(context.client, {_type: 'validationTest'})
      const id = uniqueDoc._id!

      // create draft document
      await createUniqueDocument(context.client, {
        _type: 'inspectorsTest',
        _id: `drafts.${id}`,
        name: 'Edited by e2e test runner',
      })

      await page.goto(`/content/input-debug;validationTest;${id}`)

      // Click to open inspector
      await page.getByRole('button', {name: 'Validation', exact: true}).click({timeout: 0})

      // Expect button to be selected and inspector to be visible
      await expect(
        page
          .getByRole('button', {name: 'Validation', exact: true})
          .and(page.locator('[data-selected]')),
      ).toBeVisible()
      await expect(page.locator('aside[data-ui="DocumentInspectorPanel"]')).toBeVisible()
      await expect(page.locator('aside[data-ui="DocumentInspectorPanel"] h1')).toContainText(
        'Validation',
      )
    })

    test('open "Review changes" inspector', async ({page}) => {
      // create published document
      const uniqueDoc = await createUniqueDocument(context.client, {_type: 'inspectorsTest'})
      const id = uniqueDoc._id!

      // create draft document
      await createUniqueDocument(context.client, {
        _type: 'inspectorsTest',
        _id: `drafts.${id}`,
        name: 'Edited by e2e test runner',
      })

      await page.goto(`/content/input-debug;inspectorsTest;${id}`)

      // Click to open inspector
      await page.locator('[data-testid="review-changes-button"]').click()

      // Expect button to be selected and inspector to be visible
      await expect(
        page.locator('[data-testid="review-changes-button"][data-selected]'),
      ).toBeVisible()
      await expect(page.locator('aside[data-ui="DocumentInspectorPanel"]')).toBeVisible()
      await expect(page.locator('aside[data-ui="DocumentInspectorPanel"] h1')).toContainText(
        'Review changes',
      )

      await context.client.delete(id)
    })
  })
})
