import {configure} from '@chromatic-com/vitest'
import {ErrorOutlineIcon} from '@sanity/icons/ErrorOutline'
import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {page} from 'vitest/browser'

import {expectStable} from '../../../../../../test/browser/testHelpers'
import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {ToneIcon} from '../../../../../ui-components/toneIcon/ToneIcon'
import {Icon} from '../../../../../ui-kit'
import {VariantMark} from '../../../../variants/components/VariantMark'
import {renderWithDetailLinkSpace} from '../../PerspectiveDetailLink'
import {AudienceMenuItemContent} from '../AudienceMenuItemContent'

// Layout is measured, not compared visually
configure({disableAutoSnapshot: true})

const LONG_TITLE = 'Regional Marketing Launch: plymouth / New / brand-z / rich-customers'

/** The element that clips the title: the one whose own text overflows with an ellipsis */
function clippedTitle(): HTMLElement {
  const root = page.getByTestId('audience-menu-item-title').element()
  const node = [root, ...root.querySelectorAll<HTMLElement>('*')].find(
    (el) => el.textContent === LONG_TITLE && getComputedStyle(el).textOverflow === 'ellipsis',
  )
  if (!node) throw new Error('no truncating title element')
  return node as HTMLElement
}

function rect(testId: string) {
  return page.getByTestId(testId).element().getBoundingClientRect()
}

function renderRow(trailing: boolean) {
  return render(
    <TestWrapper schemaTypes={[]}>
      <div style={{width: 300}}>
        {renderWithDetailLinkSpace(
          <AudienceMenuItemContent
            mark={<VariantMark size="row" style={{marginInline: '-0.375rem'}} />}
            title={LONG_TITLE}
            trailing={
              trailing ? (
                <Icon
                  data-testid="mismatch-icon"
                  icon={<ToneIcon icon={ErrorOutlineIcon} tone="critical" />}
                  size={1}
                />
              ) : undefined
            }
          />,
        )}
      </div>
    </TestWrapper>,
  )
}

describe('AudienceMenuItemContent', () => {
  it('truncates a long title before the trailing icon, which keeps a column of its own', async () => {
    void renderRow(true)
    await expect.element(page.getByTestId('mismatch-icon')).toBeVisible()
    await expectStable(() => JSON.stringify(rect('audience-menu-item-title')))

    // One line that ends in an ellipsis
    const title = clippedTitle()
    expect(title.scrollWidth).toBeGreaterThan(title.clientWidth)

    const titleBox = rect('audience-menu-item-title')
    const trailing = rect('audience-menu-item-trailing')
    const linkSpace = rect('perspective-detail-link-space')
    // The title stops before the icon, and the icon before the detail link's space
    expect(titleBox.right).toBeLessThanOrEqual(trailing.left)
    expect(trailing.right).toBeLessThanOrEqual(linkSpace.left)
    // The icon fills its column and sits level with the title
    const icon = rect('mismatch-icon')
    expect(icon.left).toBeGreaterThanOrEqual(trailing.left - 0.5)
    expect(icon.right).toBeLessThanOrEqual(trailing.right + 0.5)
    const middle = (box: DOMRect) => box.top + box.height / 2
    expect(Math.abs(middle(icon) - middle(titleBox))).toBeLessThanOrEqual(1)
  })

  it('truncates a long title before the detail link when there is no trailing icon', async () => {
    void renderRow(false)
    await expect.element(page.getByTestId('audience-menu-item-title')).toBeVisible()
    await expectStable(() => JSON.stringify(rect('audience-menu-item-title')))

    const title = clippedTitle()
    expect(title.scrollWidth).toBeGreaterThan(title.clientWidth)
    expect(rect('audience-menu-item-title').right).toBeLessThanOrEqual(
      rect('perspective-detail-link-space').left,
    )
    expect(page.getByTestId('audience-menu-item-trailing').query()).toBeNull()
  })
})
