import {InfoOutlineIcon} from '@sanity/icons/InfoOutline'
import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {expectTextShown, visibleTooltips} from '../../../test/browser/testHelpers'
import {TestWrapper} from '../../../test/browser/TestWrapper'
import {Tooltip} from './Tooltip'

describe('Tooltip', () => {
  it('opens when the pointer rests on an svg trigger', async () => {
    await render(
      <TestWrapper schemaTypes={[]}>
        <Tooltip content="About this icon">
          <InfoOutlineIcon data-testid="trigger" />
        </Tooltip>
      </TestWrapper>,
    )

    await userEvent.hover(page.getByTestId('trigger'))

    await expectTextShown('About this icon')
  })

  it('opens when a control inside its trigger takes focus', async () => {
    await render(
      <TestWrapper schemaTypes={[]}>
        <Tooltip content="Publish">
          <span>
            <button data-testid="trigger" type="button">
              Publish
            </button>
          </span>
        </Tooltip>
      </TestWrapper>,
    )

    ;(page.getByTestId('trigger').element() as HTMLElement).focus()

    await expect.poll(() => visibleTooltips().length).toBe(1)
  })
})
