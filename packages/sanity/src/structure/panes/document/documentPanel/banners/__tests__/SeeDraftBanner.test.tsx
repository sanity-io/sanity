import {render, screen} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {beforeEach, describe, expect, it, type Mock, vi} from 'vitest'

import {createTestProvider} from '../../../../../../../test/testUtils/TestProvider'
import {useSetPerspective} from '../../../../../../core/perspective/useSetPerspective'
import {structureUsEnglishLocaleBundle} from '../../../../../i18n'
import {SeeDraftBanner} from '../SeeDraftBanner'

// The banner imports the setter relatively (it is an internal), so the source module is mocked
vi.mock('../../../../../../core/perspective/useSetPerspective', () => ({
  useSetPerspective: vi.fn(),
}))

const mockUseSetPerspective = useSetPerspective as Mock<typeof useSetPerspective>
const setPerspective = vi.fn()

async function renderBanner({variantsEnabled = false}: {variantsEnabled?: boolean} = {}) {
  const wrapper = await createTestProvider({
    resources: [structureUsEnglishLocaleBundle],
    config: variantsEnabled ? {beta: {variants: {enabled: true}}} : undefined,
  })

  return render(<SeeDraftBanner />, {wrapper})
}

describe('SeeDraftBanner', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUseSetPerspective.mockReturnValue(setPerspective)
  })

  it('says the document is published and offers to view the draft', async () => {
    await renderBanner()

    expect(screen.getByTestId('see-draft-banner')).toBeInTheDocument()
    expect(
      screen.getByText('This is a published document. Switch to drafts to edit it.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', {name: 'View draft'})).toBeInTheDocument()
  })

  it('switches to the drafts perspective without creating a document', async () => {
    await renderBanner()

    await userEvent.click(screen.getByRole('button', {name: 'View draft'}))

    expect(setPerspective).toHaveBeenCalledTimes(1)
    expect(setPerspective).toHaveBeenCalledWith('drafts')
  })

  it('keeps the purple (suggest) tone with Variants off', async () => {
    await renderBanner()

    const banner = await screen.findByTestId('see-draft-banner')
    expect(banner).toHaveAttribute('data-tone', 'suggest')
  })

  it('is neutral grey with Variants on, so it keeps a background', async () => {
    await renderBanner({variantsEnabled: true})

    const banner = await screen.findByTestId('see-draft-banner')
    // `default` would paint the pane's own colour and the banner would have no visible fill
    expect(banner).toHaveAttribute('data-tone', 'neutral')
    expect(screen.getByRole('button', {name: 'View draft'})).toBeInTheDocument()
  })
})
