import {render, screen} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {route, RouterProvider, RouteScope, type SearchParam} from 'sanity/router'
import {describe, expect, it, vi} from 'vitest'

import {createTestProvider} from '../../../../../../test/testUtils/TestProvider'
import {type Tool} from '../../../../config/types'
import {createMockVariant} from '../../../__fixtures__/createMockVariant'
import {variantsUsEnglishLocaleBundle} from '../../../i18n'
import {type SystemVariant} from '../../../types'
import {VariantDocumentsEmptyState} from '../VariantDocumentsEmptyState'

const EmptyTool = () => null

/** A Structure tool the studio renamed: its name and title are not "structure". */
const CONTENT_TOOL: Tool = {
  name: 'content',
  title: 'Content',
  component: EmptyTool,
  __internalApplicationType: 'sanity/structure',
}

const OTHER_TOOL: Tool = {name: 'dashboard', title: 'Dashboard', component: EmptyTool}

const VARIANT: SystemVariant = {
  ...createMockVariant('members'),
  metadata: {title: 'Members', description: []},
}

async function renderEmptyState({
  basePath,
  searchParams = [],
  tools,
  variant = VARIANT,
}: {
  basePath?: string
  searchParams?: SearchParam[]
  tools: Tool[]
  variant?: SystemVariant
}) {
  const TestProvider = await createTestProvider({
    config: {basePath, tools},
    resources: [variantsUsEnglishLocaleBundle],
  })
  const onNavigate = vi.fn<(opts: {path: string; replace?: boolean}) => void>()

  render(
    <TestProvider>
      <RouterProvider
        router={route.create('/')}
        state={{_searchParams: searchParams}}
        onNavigate={onNavigate}
      >
        {/* The detail page renders inside the Variants tool's route scope */}
        <RouteScope scope="variants">
          <VariantDocumentsEmptyState variant={variant} />
        </RouteScope>
      </RouterProvider>
    </TestProvider>,
  )

  return {onNavigate}
}

function navigatedTo(onNavigate: ReturnType<typeof vi.fn>): URL {
  expect(onNavigate).toHaveBeenCalledTimes(1)
  return new URL(onNavigate.mock.calls[0][0].path, 'http://localhost')
}

describe('VariantDocumentsEmptyState', () => {
  it('names the Structure tool by its configured title, in the guidance and on the button', async () => {
    await renderEmptyState({tools: [OTHER_TOOL, CONTENT_TOOL]})

    expect(await screen.findByTestId('variant-documents-empty-state')).toHaveTextContent(
      'Open a document in Content with Members selected',
    )
    expect(screen.getByTestId('variant-documents-empty-open-structure')).toHaveTextContent(
      'Open Content',
    )
  })

  it('opens the Structure tool with the variant selected, keeping the other sticky params', async () => {
    const user = userEvent.setup()
    const {onNavigate} = await renderEmptyState({
      searchParams: [
        ['perspective', 'rSummer'],
        ['variant', 'market:nordics,variant:other'],
      ],
      tools: [OTHER_TOOL, CONTENT_TOOL],
    })

    await user.click(await screen.findByTestId('variant-documents-empty-open-structure'))

    const url = navigatedTo(onNavigate)
    expect(url.pathname).toBe('/content')
    expect(url.searchParams.get('perspective')).toBe('rSummer')
    expect(url.searchParams.get('variant')).toBe('market:nordics,variant:members')
  })

  it("selects the variant under the definition's own type", async () => {
    const user = userEvent.setup()
    const {onNavigate} = await renderEmptyState({
      searchParams: [['variant', 'market:nordics,variant:other']],
      tools: [CONTENT_TOOL],
      variant: {...VARIANT, metadata: {...VARIANT.metadata, type: 'market'}},
    })

    await user.click(await screen.findByTestId('variant-documents-empty-open-structure'))

    expect(navigatedTo(onNavigate).searchParams.get('variant')).toBe('market:members,variant:other')
  })

  it("puts the workspace's base path in front of the tool", async () => {
    const user = userEvent.setup()
    const {onNavigate} = await renderEmptyState({basePath: '/studio', tools: [CONTENT_TOOL]})

    await user.click(await screen.findByTestId('variant-documents-empty-open-structure'))

    const url = navigatedTo(onNavigate)
    expect(url.pathname).toBe('/studio/content')
    expect(url.searchParams.get('variant')).toBe('variant:members')
  })

  it('leaves out the tool, and the button, when the studio has no Structure tool', async () => {
    await renderEmptyState({tools: [OTHER_TOOL]})

    expect(await screen.findByTestId('variant-documents-empty-state')).toHaveTextContent(
      'Open a document with Members selected',
    )
    expect(screen.queryByTestId('variant-documents-empty-open-structure')).not.toBeInTheDocument()
  })
})
