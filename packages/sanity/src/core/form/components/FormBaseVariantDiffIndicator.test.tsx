import {render, screen} from '@testing-library/react'
import {BaseVariantComparisonContext} from 'sanity/_singletons'
import {beforeEach, describe, expect, it, type Mock, vi} from 'vitest'

import {createTestProvider} from '../../../../test/testUtils/TestProvider'
import {useActiveReleases} from '../../releases/store/useActiveReleases'
import {FormBaseVariantDiffIndicator} from './FormBaseVariantDiffIndicator'

vi.mock('../../releases/store/useActiveReleases', () => ({useActiveReleases: vi.fn()}))

async function renderMark(compared: string | undefined) {
  const wrapper = await createTestProvider()
  render(
    <BaseVariantComparisonContext.Provider value={compared}>
      <FormBaseVariantDiffIndicator changedFromBaseVariant />
    </BaseVariantComparisonContext.Provider>,
    {wrapper},
  )
}

/**
 * The words of the tooltip. The tooltip's content is not in the DOM while it is closed, and the
 * mark's accessible name says the same.
 */
function tooltipText(): string {
  return screen.getAllByTestId('base-variant-diff-mark')[0].getAttribute('aria-label') ?? ''
}

describe('FormBaseVariantDiffIndicator tooltip', () => {
  beforeEach(() => {
    ;(useActiveReleases as Mock<typeof useActiveReleases>).mockReturnValue({
      data: [],
      byId: new Map(),
      loading: false,
      error: undefined,
    } as unknown as ReturnType<typeof useActiveReleases>)
  })

  it('names the Draft when the draft was compared', async () => {
    await renderMark('drafts')
    expect(tooltipText()).toContain('Draft')
  })

  it('names the Published version when it was compared', async () => {
    await renderMark('published')
    expect(tooltipText()).toContain('Published')
  })

  it('does not read Draft for a release that is not among the active releases', async () => {
    await renderMark('rUnknown')
    expect(tooltipText()).toContain('rUnknown')
    expect(tooltipText()).not.toContain('Draft')
  })

  it('names the Reference, not the base variant, in the comparison view', async () => {
    await renderMark('reference')
    expect(tooltipText()).toContain('Differs from')
    expect(tooltipText()).toContain('Reference')
    expect(tooltipText()).not.toContain('Default')
    expect(screen.getAllByTestId('base-variant-diff-mark')[0].getAttribute('aria-label')).toBe(
      'Differs from Reference',
    )
  })
})
