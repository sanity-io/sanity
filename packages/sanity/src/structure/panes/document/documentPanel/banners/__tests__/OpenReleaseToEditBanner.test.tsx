import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {type ReleaseDocument} from 'sanity'
import {describe, expect, it, vi} from 'vitest'

import {createTestProvider} from '../../../../../../../test/testUtils/TestProvider'
import {useSetPerspective} from '../../../../../../core/perspective/useSetPerspective'
import {structureUsEnglishLocaleBundle} from '../../../../../i18n'
import {OpenReleaseToEditBanner} from '../OpenReleaseToEditBanner'

vi.mock('../../../../../../core/perspective/useSetPerspective', () => ({
  useSetPerspective: vi.fn(),
}))

function release(name: string, title: string) {
  return {
    _id: `_.releases.${name}`,
    _type: 'system.release',
    _rev: `rev-${name}`,
    _createdAt: '2023-10-10T08:00:00Z',
    _updatedAt: '2023-10-10T09:00:00Z',
    name,
    state: 'active',
    metadata: {title, releaseType: 'asap'},
  } satisfies ReleaseDocument
}

const spring = release('rSpring', 'Spring launch')
const summer = release('rSummer', 'Summer sale')

describe('OpenReleaseToEditBanner', () => {
  it('names the release and opens it to edit', async () => {
    const setPerspective = vi.fn()
    vi.mocked(useSetPerspective).mockReturnValue(setPerspective)
    const wrapper = await createTestProvider({resources: [structureUsEnglishLocaleBundle]})

    render(
      <OpenReleaseToEditBanner releaseId="rSpring" releases={[spring]} currentRelease={spring} />,
      {
        wrapper,
      },
    )

    expect(screen.getByTestId('open-release-to-edit-banner')).toHaveTextContent('Spring launch')
    await userEvent.click(screen.getByRole('button'))
    expect(setPerspective).toHaveBeenCalledWith('rSpring')
  })

  it('counts the other releases that hold a version', async () => {
    vi.mocked(useSetPerspective).mockReturnValue(vi.fn())
    const wrapper = await createTestProvider({resources: [structureUsEnglishLocaleBundle]})

    render(
      <OpenReleaseToEditBanner
        releaseId="rSpring"
        releases={[spring, summer]}
        currentRelease={spring}
      />,
      {wrapper},
    )

    expect(screen.getByText(/and 1 more release/)).toBeInTheDocument()
  })
})
