import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {page} from 'vitest/browser'

import {activeASAPRelease} from '../../../../../releases/__fixtures__/release.fixture'
import {VariantDocumentBundleChipsStory} from './VariantDocumentBundleChipsStory'

describe('VariantDocumentBundleChips', () => {
  it('paints the release chip in the primary badge tone', async () => {
    await render(<VariantDocumentBundleChipsStory />)

    const title = activeASAPRelease.metadata.title
    const badge = page.getByTitle(title).first()
    await expect.element(badge).toBeVisible()
    expect(badge.element().classList.contains('sanity-badge-primary')).toBe(true)
  })
})
