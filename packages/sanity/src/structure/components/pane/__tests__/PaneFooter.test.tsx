import {queryHelpers, render, screen} from '@testing-library/react'
import {beforeAll, describe, expect, it, vi} from 'vitest'

import {createTestProvider} from '../../../../../test/testUtils/TestProvider'
import {PaneFooter} from '../PaneFooter'
import {type PaneContextValue} from '../types'
import {usePane} from '../usePane'

vi.mock('../usePane')

const mockUsePane = vi.mocked(usePane)

let wrapper: React.ComponentType<{children: React.ReactNode}>

function queryFooters() {
  return queryHelpers.queryAllByAttribute('data-sanity-document-footer', document.body, '')
}

beforeAll(async () => {
  wrapper = await createTestProvider()
})

describe('PaneFooter', () => {
  it('marks the footer with the attribute a host selects on to hide it', async () => {
    mockUsePane.mockReturnValue({collapsed: false} as PaneContextValue)
    render(
      <PaneFooter>
        <span data-testid="footer-content" />
      </PaneFooter>,
      {wrapper},
    )

    const content = await screen.findByTestId('footer-content')
    const [footer] = queryFooters()

    expect(queryFooters()).toHaveLength(1)
    expect(footer).toBe(screen.getByTestId('pane-footer'))
    expect(footer).toContainElement(content)
  })
})
