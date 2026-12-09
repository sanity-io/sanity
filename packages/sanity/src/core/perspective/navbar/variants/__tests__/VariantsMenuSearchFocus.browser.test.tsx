import {configure} from '@chromatic-com/vitest'
import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {page} from 'vitest/browser'

import {VariantsMenuStory} from './VariantsMenuStory'

// Focus is asserted, not compared visually
configure({disableAutoSnapshot: true})

describe('VariantsMenu search field', () => {
  it('takes the focus each time the menu opens, as the document header menus do', async () => {
    void render(<VariantsMenuStory />)
    const trigger = page.getByTestId('variants-nav-menu-button')

    await trigger.click()
    const search = page.getByRole('menu').getByRole('textbox')
    await expect.element(search).toBeVisible()
    const input = search.element()
    await expect.poll(() => document.activeElement).toBe(input)

    // A closed menu stays mounted, hidden, so the same field must take the focus on the next open
    await trigger.click()
    await expect.poll(() => input.checkVisibility()).toBe(false)
    await trigger.click()
    await expect.poll(() => input.checkVisibility()).toBe(true)
    await expect.poll(() => document.activeElement).toBe(input)
  })
})
