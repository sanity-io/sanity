import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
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

// The tooltip only mounts its content while it is open
async function tooltipText(): Promise<string> {
  await userEvent.hover(screen.getAllByTestId('base-variant-diff-mark')[0])
  const tooltips = await screen.findAllByTestId('base-variant-diff-tooltip')
  return tooltips[0].textContent ?? ''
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
    expect(await tooltipText()).toContain('Draft')
  })

  it('names the Published version when it was compared', async () => {
    await renderMark('published')
    expect(await tooltipText()).toContain('Published')
  })

  it('does not read Draft for a release that is not among the active releases', async () => {
    await renderMark('rUnknown')
    const text = await tooltipText()
    expect(text).toContain('rUnknown')
    expect(text).not.toContain('Draft')
  })

  it('names the Reference, not the base variant, in the comparison view', async () => {
    await renderMark('reference')
    const text = await tooltipText()
    expect(text).toContain('Differs from')
    expect(text).toContain('Reference')
    expect(text).not.toContain('Default')
    expect(screen.getAllByTestId('base-variant-diff-mark')[0].getAttribute('aria-label')).toBe(
      'Differs from Reference',
    )
  })
})
