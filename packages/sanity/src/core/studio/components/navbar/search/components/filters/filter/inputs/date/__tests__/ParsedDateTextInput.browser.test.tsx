import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {TestWrapper} from '../../../../../../../../../../../../test/browser/TestWrapper'
import {LocaleProvider} from '../../../../../../../../../../i18n/components/LocaleProvider'
import {SearchProvider} from '../../../../../../contexts/search/SearchProvider'
import {CommonDateEqualInput} from '../CommonDateEqual'

const NOOP = () => undefined

function Harness() {
  return (
    <TestWrapper schemaTypes={[]}>
      <SearchProvider>
        <LocaleProvider>
          <CommonDateEqualInput isDateTime={false} onChange={NOOP} value={null} />
        </LocaleProvider>
      </SearchProvider>
    </TestWrapper>
  )
}

describe('search date text input', () => {
  it('stays a text field inside its validity tooltip and explains an unparsable date', async () => {
    await render(<Harness />)

    const field = page.getByRole('textbox', {name: 'Date'})
    await expect.element(field).toBeVisible()

    await userEvent.fill(field, 'not a date')
    await userEvent.tab()

    await expect.element(field).toHaveAttribute('aria-invalid', 'true')
    await userEvent.hover(field)
    await expect
      .poll(() => page.getByText('Must be in the format: Jan 1, 2000').elements().length)
      .toBeGreaterThan(0)
  })
})
