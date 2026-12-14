import {expect} from '@playwright/test'

import {test} from '../../studio-test'

test('fields groups can use/not use i18n titles', async ({page, createDraftDocument}) => {
  await createDraftDocument('/content/input-debug;field-groups;fieldGroupsWithI18n')

  await expect(page.getByTestId(`group-tab-i18n-group1`)).toBeVisible()

  // Should be translated (see e2e studio `i18n/bundles`)
  // An Astryx tab repeats its label in an `aria-hidden` copy that reserves the width of its bold
  // state, so the text content is doubled: assert on the accessible name
  await expect(page.getByTestId('group-tab-i18n-group1')).toHaveAccessibleName('🇺🇸 Group 1')
  // Should intentionally not be translated, eg show the missing key
  await expect(page.getByTestId('group-tab-i18n-group2')).toHaveAccessibleName(
    'intentionally-missing-key',
  )
  // Should show defined title if no `i18n` key is defined
  await expect(page.getByTestId('group-tab-non-i18n-group3')).toHaveAccessibleName(
    '🌐 Non-i18n group',
  )
})
