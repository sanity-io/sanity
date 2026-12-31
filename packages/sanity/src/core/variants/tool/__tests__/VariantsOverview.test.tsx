import {render, screen, waitFor, within} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {act, type Ref, type HTMLProps} from 'react'
import {VariantsModePromiseContext} from 'sanity/_singletons'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'

import {setupVirtualListEnv} from '../../../../../test/testUtils/setupVirtualListEnv'
import {createTestProvider} from '../../../../../test/testUtils/TestProvider'
import {type SingleWorkspace} from '../../../config/types'
import {createMockVariantsStore} from '../../__fixtures__/createMockVariantsStore'
import {
  legacyVariantAlphaAudience,
  variantAlphaAudience,
  variantNorwegianMarket,
} from '../../__fixtures__/variants.fixture'
import {type VariantsMode} from '../../contexts/mode/types'
import {variantsUsEnglishLocaleBundle} from '../../i18n'
import {normalizeStoredVariant} from '../../store/normalizeStoredVariant'
import {type EditableSystemVariant, type SystemVariant} from '../../types'
import {VariantsOverview} from '../overview/VariantsOverview'
import {getVariantId} from '../util'

const mockNavigate = vi.fn()

const routerState = vi.hoisted(() => ({
  variantId: undefined as string | undefined,
}))

const variantsMock = vi.hoisted(() => ({
  data: [] as SystemVariant[],
  byId: new Map<string, SystemVariant>(),
  loading: false,
  error: undefined as Error | undefined,
}))

const variantOperationsMock = vi.hoisted(() => ({
  createVariant: vi.fn(),
  updateVariant: vi.fn(),
  deleteVariant: vi.fn(),
  migrateVariantConditions: vi.fn(),
}))

const variantPermissionsMock = vi.hoisted(() => ({
  checkWithPermissionGuard: vi.fn(),
}))

const documentCountsMock = vi.hoisted(() => ({
  data: null as Record<string, number> | null,
  loading: true,
  error: null as Error | null,
}))

const telemetryMock = vi.hoisted(() => ({
  log: vi.fn(),
}))

vi.mock('@sanity/telemetry/react', () => ({
  useTelemetry: vi.fn(() => telemetryMock),
}))

vi.mock('sanity/router', async (importOriginal) => ({
  ...(await importOriginal()),
  useRouter: vi.fn(() => ({
    state: routerState,
    navigate: mockNavigate,
    resolveIntentLink: vi.fn(),
    resolvePathFromState: vi.fn(({variantId}: {variantId?: string}) =>
      variantId ? `/variants/${variantId}` : '/variants',
    ),
  })),
  StateLink: function MockStateLink({
    ref,
    state,
    ...rest
  }: {state?: {variantId?: string}} & HTMLProps<HTMLAnchorElement>) {
    return (
      // oxlint-disable-next-line jsx_a11y/anchor-has-content
      <a
        {...rest}
        ref={ref as Ref<HTMLAnchorElement>}
        href={state?.variantId ? `/variants/${state.variantId}` : '/variants'}
        onClick={(event) => {
          rest.onClick?.(event)
          event.preventDefault()
          mockNavigate(state)
        }}
      />
    )
  },
}))

vi.mock('../../store/useAllVariants', () => ({
  useAllVariants: vi.fn(() => ({
    data: variantsMock.data,
    byId: variantsMock.byId,
    loading: variantsMock.loading,
    error: variantsMock.error,
  })),
}))

let variantsStore = createMockVariantsStore()

vi.mock('../../store/useVariantsStore', () => ({
  useVariantsStore: vi.fn(() => variantsStore.store),
}))

vi.mock('../../store/useVariantOperations', () => ({
  useVariantOperations: vi.fn(() => variantOperationsMock),
}))

vi.mock('../../store/useVariantPermissions', () => ({
  useVariantPermissions: vi.fn(() => variantPermissionsMock),
}))

vi.mock('../../hooks/useVariantDocuments', () => ({
  useVariantDocuments: vi.fn(() => ({loading: false, results: [], error: null})),
}))

vi.mock('../../../releases/store/useActiveReleases', () => ({
  useActiveReleases: vi.fn(() => ({data: [], byId: new Map(), loading: false, error: null})),
}))

vi.mock('../../hooks/useVariantsDocumentCounts', () => ({
  useVariantsDocumentCounts: vi.fn(() => ({
    data: documentCountsMock.data,
    loading: documentCountsMock.loading,
    error: documentCountsMock.error,
  })),
}))

setupVirtualListEnv()

describe('VariantsOverview', () => {
  beforeEach(() => {
    variantsMock.data = []
    variantsMock.byId = new Map()
    variantsMock.loading = false
    variantsMock.error = undefined
    routerState.variantId = undefined
    documentCountsMock.data = null
    documentCountsMock.loading = true
    documentCountsMock.error = null
    mockNavigate.mockClear()
    variantOperationsMock.createVariant.mockReset()
    variantOperationsMock.deleteVariant.mockReset()
    variantOperationsMock.createVariant.mockImplementation(
      async (variant: EditableSystemVariant) => ({
        ...variant,
        _createdAt: '2025-01-01T00:00:00Z',
        _updatedAt: '2025-01-01T00:00:00Z',
        _rev: 'rev-1',
      }),
    )
    variantOperationsMock.deleteVariant.mockResolvedValue(undefined)
    variantOperationsMock.migrateVariantConditions.mockResolvedValue(undefined)
    variantPermissionsMock.checkWithPermissionGuard.mockResolvedValue(true)
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  const renderOverview = async (config?: Partial<SingleWorkspace>) => {
    const wrapper = await createTestProvider({
      config,
      resources: [variantsUsEnglishLocaleBundle],
    })
    const mode = Object.assign(Promise.resolve<VariantsMode>('default'), {
      status: 'fulfilled' as const,
      value: 'default' as const,
    })
    // The overview reads the mode with `use()`; a sync `render` act drops the commit's passive
    // effects once a render has called `use()` on a thenable, so mount inside an awaited act
    // oxlint-disable-next-line testing-library/no-unnecessary-act -- see above
    await act(async () => {
      render(
        <VariantsModePromiseContext value={mode}>
          <VariantsOverview />
        </VariantsModePromiseContext>,
        {wrapper},
      )
    })
    // Wait on the always-present page description rather than the search box (search now lives in the
    // shared DocumentTable command lane, which only renders once there are rows) — and not on the
    // title, which the empty state duplicates as its own h1.
    await screen.findByText(/Manage variant definitions/, {}, {timeout: 5000})
  }

  const setVariants = (variants: SystemVariant[]) => {
    variantsMock.data = variants
    variantsMock.byId = new Map(variants.map((variant) => [variant._id, variant]))
  }

  it('renders title, description, create action, and search', async () => {
    setVariants([variantAlphaAudience])

    await renderOverview()

    expect(screen.getByRole('heading', {level: 1, name: 'Variant definitions'})).toBeInTheDocument()
    expect(
      screen.getByText(
        'Manage variant definitions that control how content is personalized for different audiences, locales, and segments.',
      ),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', {name: 'New variant definition'})).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Search variant definitions…')).toBeInTheDocument()
  })

  it('lists variants in the virtualized table', async () => {
    setVariants([variantAlphaAudience, variantNorwegianMarket])

    await renderOverview()

    await waitFor(() => {
      expect(screen.getAllByTestId('table-row')).toHaveLength(2)
    })

    expect(screen.getByText('Alpha audience')).toBeInTheDocument()
    expect(screen.getByText('Norwegian market')).toBeInTheDocument()
  })

  it('renders live document counts for each variant', async () => {
    setVariants([variantAlphaAudience, variantNorwegianMarket])
    documentCountsMock.data = {
      [variantAlphaAudience._id]: 2,
      [variantNorwegianMarket._id]: 0,
    }
    documentCountsMock.loading = false

    await renderOverview()

    await waitFor(() => {
      expect(screen.getAllByTestId('table-row')).toHaveLength(2)
    })

    const rows = screen.getAllByTestId('table-row')
    const alphaRow = rows.find((row) => within(row).queryByText('Alpha audience'))
    const norwegianRow = rows.find((row) => within(row).queryByText('Norwegian market'))

    expect(alphaRow).toBeDefined()
    expect(norwegianRow).toBeDefined()
    expect(within(alphaRow!).getByText('2')).toBeInTheDocument()
    expect(within(norwegianRow!).getByText('0')).toBeInTheDocument()
  })

  it('renders a fallback in the documents column when counts fail to load', async () => {
    setVariants([variantAlphaAudience])
    documentCountsMock.data = null
    documentCountsMock.loading = false
    documentCountsMock.error = new Error('network')

    await renderOverview()

    await waitFor(() => {
      expect(screen.getAllByTestId('table-row')).toHaveLength(1)
    })

    expect(within(screen.getAllByTestId('table-row')[0]!).getByText('-')).toBeInTheDocument()
  })

  it('filters variants when searching by title or condition', async () => {
    setVariants([variantAlphaAudience, variantNorwegianMarket])
    const user = userEvent.setup()

    await renderOverview()

    await waitFor(() => expect(screen.getAllByTestId('table-row')).toHaveLength(2))

    const search = screen.getByPlaceholderText('Search variant definitions…')
    await user.type(search, 'Norwegian')

    await waitFor(() => {
      expect(screen.getAllByTestId('table-row')).toHaveLength(1)
    })

    expect(screen.getByText('Norwegian market')).toBeInTheDocument()
    expect(screen.queryByText('Alpha audience')).not.toBeInTheDocument()

    await user.clear(search)
    await user.type(search, 'nb-no')

    await waitFor(() => {
      expect(screen.getAllByTestId('table-row')).toHaveLength(1)
    })

    within(screen.getAllByTestId('table-row')[0]!).getByText('Norwegian market')
  })

  it('navigates to variant detail when a row title is activated', async () => {
    setVariants([variantAlphaAudience])
    const user = userEvent.setup()

    await renderOverview()

    await waitFor(() => expect(screen.getAllByTestId('table-row')).toHaveLength(1))

    await user.click(screen.getByText('Alpha audience'))

    expect(mockNavigate).toHaveBeenCalledWith({
      variantId: getVariantId(variantAlphaAudience._id),
    })
    expect(telemetryMock.log).toHaveBeenCalledWith(
      expect.objectContaining({name: 'Variant Detail Link Clicked'}),
      {location: 'variants_overview'},
    )
  })

  it('deletes a variant from the row actions menu', async () => {
    setVariants([variantAlphaAudience])
    documentCountsMock.data = {[variantAlphaAudience._id]: 0}
    documentCountsMock.loading = false
    const user = userEvent.setup()

    await renderOverview()

    await waitFor(() => expect(screen.getAllByTestId('table-row')).toHaveLength(1))

    const menuButton = screen
      .getAllByRole('button')
      .find((button) => button.id === 'variant-actions-alpha-audience')

    if (!menuButton) throw new Error('Variant actions menu button not found')

    await user.click(menuButton)
    await user.click(await screen.findByText('Delete variant definition'))
    await user.click(await screen.findByTestId('confirm-button'))

    await waitFor(() => {
      expect(variantOperationsMock.deleteVariant).toHaveBeenCalledWith(variantAlphaAudience._id)
    })
  })

  it('does not delete a variant from the row actions menu when it has documents', async () => {
    setVariants([variantAlphaAudience])
    documentCountsMock.data = {[variantAlphaAudience._id]: 2}
    documentCountsMock.loading = false
    const user = userEvent.setup()

    await renderOverview()

    await waitFor(() => expect(screen.getAllByTestId('table-row')).toHaveLength(1))

    const menuButton = screen
      .getAllByRole('button')
      .find((button) => button.id === 'variant-actions-alpha-audience')

    if (!menuButton) throw new Error('Variant actions menu button not found')

    await user.click(menuButton)
    await user.click(await screen.findByText('Delete variant definition'))

    expect(variantOperationsMock.deleteVariant).not.toHaveBeenCalled()
  })

  it('duplicates a variant from the row actions menu and navigates to the duplicate', async () => {
    setVariants([variantAlphaAudience, variantNorwegianMarket])
    variantsStore = createMockVariantsStore([variantAlphaAudience, variantNorwegianMarket])
    variantOperationsMock.createVariant.mockImplementation(async (variant) => {
      variantsStore.list(variant)
    })
    documentCountsMock.data = {[variantAlphaAudience._id]: 0, [variantNorwegianMarket._id]: 0}
    documentCountsMock.loading = false
    const user = userEvent.setup()

    await renderOverview()

    await waitFor(() => expect(screen.getAllByTestId('table-row')).toHaveLength(2))

    const menuButton = screen
      .getAllByRole('button')
      .find((button) => button.id === 'variant-actions-alpha-audience')

    if (!menuButton) throw new Error('Variant actions menu button not found')

    await user.click(menuButton)
    await user.click(await screen.findByText('Duplicate variant definition'))

    const dialog = await screen.findByRole('dialog', {name: 'Duplicate variant definition'})
    expect(within(dialog).getByTestId('variant-form-title')).toHaveValue(
      'Alpha audience (duplicated)',
    )

    const conditionValues = await within(dialog).findAllByTestId('variant-form-condition-value')
    await user.clear(conditionValues[0]!)
    await user.type(conditionValues[0]!, 'beta')
    await user.click(within(dialog).getByTestId('duplicate-variant-button'))

    await waitFor(() => {
      expect(variantOperationsMock.createVariant).toHaveBeenCalledTimes(1)
    })

    const duplicate = variantOperationsMock.createVariant.mock.calls[0]![0] as EditableSystemVariant

    expect(duplicate.conditions).toEqual([
      {_key: 'audience', _type: 'condition', name: 'audience', value: 'beta'},
      {_key: 'locale', _type: 'condition', name: 'locale', value: 'en-US'},
    ])
    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith({variantId: getVariantId(duplicate._id)})
    })
  })

  it('shows filter empty state when condition filters exclude every definition', async () => {
    setVariants([variantAlphaAudience, variantNorwegianMarket])
    const user = userEvent.setup()

    await renderOverview()

    await waitFor(() => expect(screen.getAllByTestId('table-row')).toHaveLength(2))

    await user.click(screen.getByRole('button', {name: 'Add filter'}))
    const filterPopover = (await screen.findByPlaceholderText('Search dimensions…')).closest(
      '[data-ui="Popover"]',
    )
    if (!filterPopover) throw new Error('Filter popover not found')
    const filterMenu = within(filterPopover as HTMLElement)

    // Drive dimensions and values by testid: the selected dimension's label is echoed as a muted
    // Text header in the right (values) pane, so getByText('Audience') is ambiguous, and the button's
    // accessible name doesn't resolve cleanly for getByRole.
    await user.click(filterMenu.getByTestId('variant-filter-dimension-audience'))
    await user.click(filterMenu.getByTestId('variant-filter-value-audience-alpha'))

    await user.click(filterMenu.getByTestId('variant-filter-dimension-locale'))
    await user.click(filterMenu.getByTestId('variant-filter-value-locale-nb-NO'))

    await waitFor(() => {
      expect(screen.queryByTestId('table-row')).not.toBeInTheDocument()
    })

    expect(screen.getByTestId('variants-filter-empty-state')).toHaveTextContent(
      'No variant definitions match the active filters',
    )
    expect(screen.queryByTestId('variants-empty-state')).not.toBeInTheDocument()
  })

  it('reports every condition filter change with the number of active values', async () => {
    setVariants([variantAlphaAudience, variantNorwegianMarket])
    const user = userEvent.setup()

    await renderOverview()

    await waitFor(() => expect(screen.getAllByTestId('table-row')).toHaveLength(2))

    await user.click(screen.getByRole('button', {name: 'Add filter'}))
    await screen.findByLabelText('Search dimensions…')

    await user.click(screen.getByTestId('variant-filter-dimension-audience'))
    await user.click(screen.getByTestId('variant-filter-value-audience-alpha'))
    await user.click(screen.getByTestId('variant-filter-dimension-locale'))
    await user.click(screen.getByTestId('variant-filter-value-locale-en-US'))
    await user.keyboard('{Escape}')
    await user.click(screen.getByRole('button', {name: 'Remove filter Locale: en-US'}))
    await user.click(screen.getByRole('button', {name: 'Clear filters'}))

    const filterEvents = telemetryMock.log.mock.calls.filter(
      ([event]) => event.name === 'Variants Tool Filtered',
    )
    expect(filterEvents.map(([, data]) => data)).toEqual([
      {location: 'variants_overview', activeFilterCount: 1},
      {location: 'variants_overview', activeFilterCount: 2},
      {location: 'variants_overview', activeFilterCount: 1},
      {location: 'variants_overview', activeFilterCount: 0},
    ])
  })

  it('exposes the add filter popover state, its toggles, and returns focus on Escape', async () => {
    setVariants([variantAlphaAudience, variantNorwegianMarket])
    const user = userEvent.setup()

    await renderOverview()

    await waitFor(() => expect(screen.getAllByTestId('table-row')).toHaveLength(2))

    const trigger = screen.getByRole('button', {name: 'Add filter'})
    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')

    await user.click(trigger)

    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    const search = await screen.findByLabelText('Search dimensions…')
    await waitFor(() => expect(search).toHaveFocus())
    expect(document.getElementById(trigger.getAttribute('aria-controls') ?? '')).toHaveAttribute(
      'role',
      'dialog',
    )

    const dimension = screen.getByTestId('variant-filter-dimension-audience')
    await user.click(dimension)
    expect(dimension).toHaveAttribute('aria-current', 'true')

    const value = screen.getByTestId('variant-filter-value-audience-alpha')
    expect(value).toHaveAttribute('aria-pressed', 'false')
    await user.click(value)
    expect(value).toHaveAttribute('aria-pressed', 'true')

    await user.keyboard('{Escape}')

    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(trigger).toHaveFocus()
    expect(screen.getByRole('button', {name: 'Remove filter Audience: alpha'})).toBeInTheDocument()
  })

  it('shows empty state when there are no variants', async () => {
    variantsMock.data = []

    await renderOverview()

    await waitFor(() => {
      expect(screen.getByTestId('variants-empty-state')).toBeInTheDocument()
    })

    expect(screen.getByTestId('variant-illustration')).toBeInTheDocument()
    expect(screen.getByTestId('no-variants-info-text')).toHaveTextContent('Variant definitions')
    const emptyState = screen.getByTestId('variants-empty-state')
    expect(
      within(emptyState).getByRole('button', {name: 'New variant definition'}),
    ).toBeInTheDocument()
    expect(
      within(emptyState).getByRole('link', {name: 'Documentation (opens in a new tab)'}),
    ).toHaveAttribute('href', 'https://www.sanity.io/docs/content-variants')
    expect(screen.getAllByRole('heading', {level: 1})).toHaveLength(1)
    expect(within(emptyState).getByRole('heading', {level: 2})).toHaveTextContent(
      'Variant definitions',
    )
  })

  it('shows loading skeleton rows while variants are loading', async () => {
    variantsMock.data = []
    variantsMock.loading = true

    await renderOverview()

    await waitFor(() => {
      expect(screen.getAllByTestId('table-row-skeleton')).toHaveLength(3)
    })
  })

  it('opens the create variant dialog and navigates after submit', async () => {
    const user = userEvent.setup()

    await renderOverview()

    await user.click(screen.getAllByRole('button', {name: 'New variant definition'})[0]!)

    expect(screen.getByRole('dialog', {name: 'Create variant definition'})).toBeInTheDocument()

    await user.type(screen.getByTestId('variant-form-title'), 'Loyal customers')
    await user.type(screen.getByTestId('variant-form-condition-key'), 'audience')
    await user.type(screen.getByTestId('variant-form-condition-value'), 'loyal-customers')
    await user.click(screen.getByTestId('submit-variant-button'))

    await waitFor(() => {
      expect(variantOperationsMock.createVariant).toHaveBeenCalledTimes(1)
    })

    const createdVariant = variantOperationsMock.createVariant.mock
      .calls[0]![0] as EditableSystemVariant

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith({
        variantId: getVariantId(createdVariant._id),
      })
    })
    expect(telemetryMock.log).toHaveBeenCalledWith(
      expect.objectContaining({name: 'Variant Definition Created'}),
      {location: 'variants_overview', conditionCount: 1},
    )
  })

  it('shows a mismatch error when a stored condition is not in the configured list', async () => {
    setVariants([variantAlphaAudience])

    await renderOverview({
      beta: {
        variants: {
          enabled: true,
          types: {variant: {conditions: [{name: 'locale', values: ['en-US']}]}},
        },
      },
    })

    await waitFor(() => {
      expect(screen.getAllByTestId('table-row')).toHaveLength(1)
    })

    expect(screen.getByTestId('variant-condition-mismatch')).toHaveAccessibleName(
      'The condition "audience" is not in the configured list. Edit the variant to fix it.',
    )
  })

  it('does not show a mismatch error in freeform mode', async () => {
    setVariants([variantAlphaAudience])

    await renderOverview()

    await waitFor(() => {
      expect(screen.getAllByTestId('table-row')).toHaveLength(1)
    })

    expect(screen.queryByTestId('variant-condition-mismatch')).not.toBeInTheDocument()
  })

  it('does not show a mismatch error while configured conditions are loading', async () => {
    setVariants([variantAlphaAudience])

    await renderOverview({
      beta: {
        variants: {
          enabled: true,
          types: {variant: {conditions: () => new Promise(() => undefined)}},
        },
      },
    })

    await waitFor(() => {
      expect(screen.getAllByTestId('table-row')).toHaveLength(1)
    })

    expect(screen.queryByTestId('variant-condition-mismatch')).not.toBeInTheDocument()
  })

  it('shows error copy in the table empty state when load fails with no data', async () => {
    variantsMock.data = []
    variantsMock.loading = false
    variantsMock.error = new Error('network')

    await renderOverview()

    await waitFor(() => {
      expect(
        screen.getAllByText('Unable to load variant definitions').length,
      ).toBeGreaterThanOrEqual(1)
    })
  })

  describe('conditions migration', () => {
    const legacyVariant = normalizeStoredVariant(legacyVariantAlphaAudience)

    it('shows the create action, not the migrate action, when every definition uses the array shape', async () => {
      setVariants([variantAlphaAudience, variantNorwegianMarket])

      await renderOverview()

      expect(screen.queryByTestId('variants-migration-button')).not.toBeInTheDocument()
      expect(screen.getByRole('button', {name: 'New variant definition'})).toBeInTheDocument()
    })

    it('replaces the create action with a migrate action that explains why on hover', async () => {
      setVariants([legacyVariant, variantNorwegianMarket])

      await renderOverview()

      expect(screen.queryByRole('button', {name: 'New variant definition'})).not.toBeInTheDocument()
      const action = screen.getByTestId('variants-migration-button')
      expect(action).toHaveTextContent('Migrate documents')

      await waitFor(() => expect(action).toBeEnabled())
      await userEvent.hover(action)
      expect(
        await screen.findByText(
          '1 variant definition still stores its conditions in an outdated format.',
        ),
      ).toBeInTheDocument()
    })

    it('migrates only the definitions that need it once the user confirms', async () => {
      setVariants([legacyVariant, variantNorwegianMarket])

      await renderOverview()

      const action = screen.getByTestId('variants-migration-button')
      await waitFor(() => expect(action).toBeEnabled())
      await userEvent.click(action)

      const dialog = await screen.findByTestId('migrate-variant-conditions-dialog')
      expect(variantOperationsMock.migrateVariantConditions).not.toHaveBeenCalled()
      await userEvent.click(within(dialog).getByRole('button', {name: 'Migrate'}))

      await waitFor(() => {
        expect(variantOperationsMock.migrateVariantConditions).toHaveBeenCalledWith([legacyVariant])
      })
      await waitFor(() => {
        expect(screen.queryByTestId('migrate-variant-conditions-dialog')).not.toBeInTheDocument()
      })
    })

    it('explains the migration and previews the definitions before migrating', async () => {
      const secondLegacyVariant = {...variantNorwegianMarket, needsMigration: true}
      setVariants([legacyVariant, secondLegacyVariant, variantAlphaAudience])

      await renderOverview()

      const action = screen.getByTestId('variants-migration-button')
      await waitFor(() => expect(action).toBeEnabled())
      await userEvent.click(action)

      const dialog = await screen.findByTestId('migrate-variant-conditions-dialog')
      expect(dialog).toHaveTextContent('Migrate 2 variant definitions')
      expect(dialog).toHaveTextContent('conditions are now stored as a list instead of an object')
      expect(
        within(dialog).getByRole('link', {name: 'Read more (opens in a new tab)'}),
      ).toHaveAttribute(
        'href',
        'https://www.sanity.io/docs/content-variants/migrating-variant-conditions',
      )

      const preview = within(dialog).getByTestId('migrate-variant-conditions-preview')
      expect(preview).toHaveTextContent('Legacy alpha audience')
      expect(preview).toHaveTextContent('audience: "alpha", locale: "en-US"')
      expect(preview).toHaveTextContent('Norwegian market')
      expect(preview).not.toHaveTextContent('Alpha audience')
    })

    it('does not migrate when the confirmation dialog is cancelled', async () => {
      setVariants([legacyVariant])

      await renderOverview()

      const action = screen.getByTestId('variants-migration-button')
      await waitFor(() => expect(action).toBeEnabled())
      await userEvent.click(action)

      const dialog = await screen.findByTestId('migrate-variant-conditions-dialog')
      await userEvent.click(within(dialog).getByRole('button', {name: 'Cancel'}))

      await waitFor(() => {
        expect(screen.queryByTestId('migrate-variant-conditions-dialog')).not.toBeInTheDocument()
      })
      expect(variantOperationsMock.migrateVariantConditions).not.toHaveBeenCalled()
    })

    it('marks the rows of definitions that need migration', async () => {
      setVariants([legacyVariant, variantNorwegianMarket])

      await renderOverview()

      await waitFor(() => {
        expect(screen.getAllByTestId('table-row')).toHaveLength(2)
      })
      const indicators = screen.getAllByTestId('variant-needs-migration')
      expect(indicators).toHaveLength(1)
      expect(indicators[0]).toHaveAccessibleName(
        'This variant definition uses an outdated conditions format and needs to be migrated',
      )
    })

    it('disables the migrate action without permission to edit variant definitions', async () => {
      variantPermissionsMock.checkWithPermissionGuard.mockResolvedValue(false)
      setVariants([legacyVariant])

      await renderOverview()

      const action = screen.getByTestId('variants-migration-button')
      await waitFor(() =>
        expect(variantPermissionsMock.checkWithPermissionGuard).toHaveBeenCalled(),
      )
      expect(action).toBeDisabled()
    })
  })
})
