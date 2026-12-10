import {expect} from '@playwright/test'

import {clearPreference, isPreferenceWrite} from '../../helpers/preferences'
import {test} from '../../studio-test'

const INSPECT_KEY = 'studio.structure-tool.inspect-view-mode'
const WAIT_OPTIONS = {timeout: 30000}

test('clicking inspect mode sets value in storage', async ({
  page,
  createDraftDocument,
  browserName,
  sanityClient,
}) => {
  test.slow(browserName === 'firefox')

  // Clear any existing inspect-view-mode key BEFORE the studio loads. The key
  // is stored per user (shared across CI runs) — if a previous run left it as
  // 'raw', the Raw JSON tab is already active, clicking it changes nothing, no
  // PUT is issued and the test times out.
  await clearPreference(sanityClient, INSPECT_KEY)

  // Create document and wait for it to be fully loaded
  await createDraftDocument('/content/book')
  await page.waitForLoadState('load', WAIT_OPTIONS)

  // Open the inspect inspector
  const contextMenuButton = page
    .getByTestId('document-pane')
    .getByTestId('pane-context-menu-button')
  await contextMenuButton.waitFor({state: 'visible', ...WAIT_OPTIONS})
  await contextMenuButton.click()

  const inspectMenuItem = page.getByRole('menuitem', {name: /Inspect/i})
  await inspectMenuItem.waitFor({state: 'visible', ...WAIT_OPTIONS})
  await inspectMenuItem.click()

  const inspectorPanel = page.locator('aside[data-ui="DocumentInspectorPanel"]')
  await expect(inspectorPanel.locator('h1')).toHaveText('Inspect', WAIT_OPTIONS)

  // Wait for the inspector's tabs to be visible
  const rawJsonTab = inspectorPanel.getByRole('tab', {name: 'Raw JSON'})
  await rawJsonTab.waitFor({state: 'visible', ...WAIT_OPTIONS})

  // Set up listener for the first network request before clicking
  const preferenceWrite = page.waitForResponse(async (response) => {
    return isPreferenceWrite(response, INSPECT_KEY)
  })

  // Click Raw JSON tab
  await rawJsonTab.click()

  // Wait for and verify the response
  const preferenceResponse = await preferenceWrite
  const responseBody = await preferenceResponse.json()
  expect(responseBody).toMatchObject({
    key: INSPECT_KEY,
    value: 'raw',
  })

  // Set up listener for the second network request before clicking.
  // Match on the response body to avoid catching a late duplicate of the first PUT.
  const preferenceWrite2 = page.waitForResponse(async (response) => {
    if (!isPreferenceWrite(response, INSPECT_KEY)) {
      return false
    }
    try {
      const body = await response.json()
      return body?.value === 'parsed'
    } catch {
      return false
    }
  })

  // Click Parsed tab
  const parsedTab = inspectorPanel.getByRole('tab', {name: 'Parsed'})
  await parsedTab.waitFor({state: 'visible', ...WAIT_OPTIONS})
  await parsedTab.click()

  // Wait for and verify the second response
  const response2 = await preferenceWrite2
  const responseBody2 = await response2.json()
  expect(responseBody2).toMatchObject({
    key: INSPECT_KEY,
    value: 'parsed',
  })
})

test('Ctrl+Alt+I toggles the inspect inspector', async ({
  page,
  createDraftDocument,
  browserName,
}) => {
  test.slow(browserName === 'firefox')

  await createDraftDocument('/content/book')
  await page.waitForLoadState('load', WAIT_OPTIONS)

  // The shortcut is handled by the document pane, so it needs focus inside it
  await page.getByTestId('document-pane').getByRole('textbox').first().focus()

  const inspectorPanel = page.locator('aside[data-ui="DocumentInspectorPanel"]')

  await page.keyboard.press('Control+Alt+KeyI')
  await expect(inspectorPanel.locator('h1')).toHaveText('Inspect', WAIT_OPTIONS)

  await page.keyboard.press('Control+Alt+KeyI')
  await expect(inspectorPanel).toHaveCount(0, WAIT_OPTIONS)
})

test('the Parsed view links the line of a field to the field in the form', async ({
  page,
  createDraftDocument,
  browserName,
}) => {
  test.slow(browserName === 'firefox')

  await createDraftDocument('/content/book')
  await page.waitForLoadState('load', WAIT_OPTIONS)

  const titleInput = page.getByTestId('field-title').getByTestId('string-input')
  await titleInput.fill('Linked from the inspector')

  // The shortcut is handled by the document pane, so it needs focus inside it
  await page.keyboard.press('Control+Alt+KeyI')
  const inspectorPanel = page.locator('aside[data-ui="DocumentInspectorPanel"]')
  await expect(inspectorPanel.locator('h1')).toHaveText('Inspect', WAIT_OPTIONS)

  // The view is stored per user, and other runs of these tests change it, so pick it here
  const parsedTab = inspectorPanel.getByRole('tab', {name: 'Parsed'})
  await parsedTab.click()

  const titleLine = inspectorPanel.locator('.json-inspector__line', {
    has: page.locator('.json-inspector__flatpath', {hasText: /^title$/}),
  })
  await expect(titleLine).toContainText('Linked from the inspector', WAIT_OPTIONS)

  // Hovering the line draws the review changes connector from the field to it
  const connectors = page.getByTestId('change-connectors-overlay').locator('path')
  await titleLine.locator('.json-inspector__value').hover()
  await expect(connectors).not.toHaveCount(0, WAIT_OPTIONS)

  // Clicking the field's name opens it in the form
  await parsedTab.focus()
  await expect(titleInput).not.toBeFocused()
  await titleLine.locator('.json-inspector__key > span').first().click()
  await expect(titleInput).toBeFocused(WAIT_OPTIONS)
})
