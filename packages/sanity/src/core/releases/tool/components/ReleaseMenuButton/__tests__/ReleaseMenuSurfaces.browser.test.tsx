import {describe, expect, test} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {testHelpers} from '../../../../../../../test/browser/testHelpers'
import {TestWrapper} from '../../../../../../../test/browser/TestWrapper'
import {Card, VStack} from '../../../../../../kit'
import {studioDefaultLocaleResources} from '../../../../../i18n/bundles/studio'
import {createMockDocument} from '../../../../__fixtures__/documentInRelease.fixture'
import {activeASAPRelease} from '../../../../__fixtures__/release.fixture'
import {releasesUsEnglishLocaleBundle} from '../../../../i18n'
import {DuplicateReleaseToastLink} from '../DuplicateReleaseToastLink'
import {ReleaseMenuButton} from '../ReleaseMenuButton'

const releaseDocument = createMockDocument()

function MenuHarness() {
  return (
    <TestWrapper
      i18nBundles={[studioDefaultLocaleResources, releasesUsEnglishLocaleBundle]}
      schemaTypes={[]}
    >
      <Card padding={4}>
        <VStack gap={4}>
          <DuplicateReleaseToastLink actionResult={{releaseId: activeASAPRelease._id}} />
          <ReleaseMenuButton
            documentsCount={1}
            documents={[releaseDocument]}
            release={activeASAPRelease}
          />
        </VStack>
      </Card>
    </TestWrapper>
  )
}

describe('release menu surfaces', () => {
  test('renders the duplicate toast link and opens the archive dialog', async () => {
    const {settleChromaticEndState} = testHelpers()
    void render(<MenuHarness />)

    await expect.element(page.getByText('View duplicated release')).toBeVisible()

    const menuButton = page.getByTestId('release-menu-button')
    await expect.element(menuButton).toBeEnabled()
    await userEvent.click(menuButton)

    const archiveItem = page.getByRole('menuitem', {name: 'Archive release'})
    await expect.element(archiveItem).toBeEnabled()
    await userEvent.click(archiveItem)

    await expect
      .element(page.getByText('Are you sure you want to archive this release?'))
      .toBeVisible()
    // The menu fades out as the dialog opens; settle on the dialog alone
    await expect.element(page.getByRole('menu')).not.toBeInTheDocument()
    await settleChromaticEndState()
  })

  test('anchors its menu under the button', async () => {
    void render(<MenuHarness />)

    const menuButton = page.getByTestId('release-menu-button')
    await expect.element(menuButton).toBeEnabled()
    await userEvent.click(menuButton)

    const menu = page.getByRole('menu')
    await expect.element(menu).toBeVisible()
    const buttonRect = menuButton.element().getBoundingClientRect()
    const menuRect = menu.element().getBoundingClientRect()
    expect(menuRect.top).toBeGreaterThanOrEqual(buttonRect.bottom - 1)
    expect(
      Math.abs(menuRect.left + menuRect.width / 2 - (buttonRect.left + buttonRect.width / 2)),
    ).toBeLessThan(menuRect.width)
  })

  test('keeps the publish confirmation open once the menu has closed', async () => {
    void render(<MenuHarness />)

    await userEvent.click(page.getByTestId('release-menu-button'))
    await userEvent.click(page.getByRole('menuitem', {name: 'Run release'}))

    await expect.element(page.getByTestId('confirm-publish-dialog')).toBeVisible()
    await expect.element(page.getByRole('menu')).not.toBeInTheDocument()
  })

  test('keeps the schedule confirmation open once the menu has closed', async () => {
    void render(<MenuHarness />)

    await userEvent.click(page.getByTestId('release-menu-button'))
    await userEvent.click(page.getByRole('menuitem', {name: 'Schedule release...'}))

    await expect.element(page.getByTestId('confirm-schedule-dialog')).toBeVisible()
    await expect.element(page.getByRole('menu')).not.toBeInTheDocument()
  })
})
