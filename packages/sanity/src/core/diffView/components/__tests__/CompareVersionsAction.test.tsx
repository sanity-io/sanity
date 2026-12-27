import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {type ComponentType, type PropsWithChildren} from 'react'
import {DiffViewContext} from 'sanity/_singletons'
import {describe, expect, test, vi} from 'vitest'

import {createTestProvider} from '../../../../../test/testUtils/TestProvider'
import {diffViewUsEnglishLocaleBundle} from '../../i18n'
import {type DiffViewContextValue} from '../../types/diffViewContext'
import {CompareVersionsAction} from '../CompareVersionsAction'

async function renderAction(diffView: DiffViewContextValue | null | undefined) {
  const TestProvider = await createTestProvider({resources: [diffViewUsEnglishLocaleBundle]})
  const wrapper: ComponentType<PropsWithChildren> = ({children}) => (
    <TestProvider>
      <DiffViewContext value={diffView}>{children}</DiffViewContext>
    </TestProvider>
  )

  render(<CompareVersionsAction />, {wrapper})
}

describe('CompareVersionsAction', () => {
  test('opens Compare versions', async () => {
    const compareVersions = vi.fn()
    await renderAction({navigateDiffView: vi.fn(), compareVersions})

    const button = screen.getByRole('button', {name: 'Compare versions'})
    expect(button).toBeEnabled()
    await userEvent.click(button)

    expect(compareVersions).toHaveBeenCalledTimes(1)
  })

  test('is disabled when there is nothing to compare with', async () => {
    await renderAction({navigateDiffView: vi.fn(), compareVersions: undefined})

    expect(screen.getByRole('button', {name: 'Compare versions'})).toBeDisabled()
  })

  test.each([
    ['without a diff view', undefined],
    ['when the diff view is disabled', null],
  ])('renders nothing %s', async (_, diffView) => {
    await renderAction(diffView)

    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})
