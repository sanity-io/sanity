import {act, render, screen, waitFor, within} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {VariantsModePromiseContext} from 'sanity/_singletons'
import {beforeEach, describe, expect, it, vi} from 'vitest'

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
import {VARIANT_DOCUMENTS_PATH} from '../../store/constants'
import {normalizeStoredVariant} from '../../store/normalizeStoredVariant'
import {type SystemVariant} from '../../types'
import {VariantDetail} from '../detail/VariantDetail'
import {getVariantId} from '../util'

const mockedSetVariant = vi.fn()

vi.mock('../../../perspective/useSetVariant', () => ({
  useSetVariant: vi.fn(() => mockedSetVariant),
}))

vi.mock('../../../perspective/usePerspective', () => ({
  usePerspective: vi.fn(() => ({
    selectedVariant: undefined,
  })),
}))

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

const toastMock = vi.hoisted(() => ({
  push: vi.fn(),
}))

const telemetryMock = vi.hoisted(() => ({
  log: vi.fn(),
}))

vi.mock('@sanity/telemetry/react', () => ({
  useTelemetry: vi.fn(() => telemetryMock),
}))

vi.mock('@sanity/ui/toast', async (importOriginal) => ({
  ...(await importOriginal()),
  useToast: vi.fn(() => toastMock),
}))

vi.mock('sanity/router', async (importOriginal) => ({
  ...(await importOriginal()),
  useRouter: vi.fn(() => ({
    state: routerState,
    navigate: mockNavigate,
    resolveIntentLink: vi.fn(),
  })),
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
  useVariantDocuments: vi.fn(() => ({
    loading: false,
    results: [],
    error: null,
  })),
}))

vi.mock('../../../releases/store/useActiveReleases', () => ({
  useActiveReleases: vi.fn(() => ({
    data: [],
    byId: new Map(),
    loading: false,
    error: null,
  })),
}))

function settledMode(mode: VariantsMode): Promise<VariantsMode> {
  return Object.assign(Promise.resolve(mode), {status: 'fulfilled' as const, value: mode})
}

describe('VariantDetail', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockedSetVariant.mockClear()
    variantsMock.data = []
    variantsMock.byId = new Map()
    variantsMock.loading = false
    variantsMock.error = undefined
    routerState.variantId = undefined
    variantPermissionsMock.checkWithPermissionGuard.mockResolvedValue(true)
    variantOperationsMock.migrateVariantConditions.mockResolvedValue(undefined)
    variantOperationsMock.updateVariant.mockImplementation(async (variant) => {
      const existingVariant = variantsMock.byId.get(variant._id)

      if (!existingVariant) {
        return variant
      }

      const updatedVariant: SystemVariant = {
        ...existingVariant,
        ...variant,
        metadata: variant.metadata ?? existingVariant.metadata,
      }

      variantsMock.byId.set(variant._id, updatedVariant)
      variantsMock.data = Array.from(variantsMock.byId.values())

      return updatedVariant
    })
  })

  const setVariants = (variants: SystemVariant[]) => {
    variantsMock.data = variants
    variantsMock.byId = new Map(variants.map((variant) => [variant._id, variant]))
  }

  const renderDetail = async (config?: Partial<SingleWorkspace>) => {
    const wrapper = await createTestProvider({
      config,
      resources: [variantsUsEnglishLocaleBundle],
    })
    let result!: ReturnType<typeof render>
    // The detail menu reads the variants mode with `use()`; a sync `render` act drops the commit's
    // passive effects once a render has called `use()` on a thenable, so mount inside an awaited act
    // oxlint-disable-next-line testing-library/no-unnecessary-act -- see above
    await act(async () => {
      result = render(
        <VariantsModePromiseContext value={settledMode('default')}>
          <VariantDetail />
        </VariantsModePromiseContext>,
        {wrapper},
      )
    })
    return result
  }

  it('shows loading state while variants are loading', async () => {
    routerState.variantId = getVariantId(variantAlphaAudience._id)
    variantsMock.loading = true

    await renderDetail()

    expect(screen.getByTestId('loading-block')).toBeInTheDocument()
  })

  it('renders title, description, conditions, and edit action when variant exists', async () => {
    const variantWithDescription: SystemVariant = {
      ...variantAlphaAudience,
      metadata: {
        ...variantAlphaAudience.metadata,
        description: [
          {
            _key: 'description',
            _type: 'block',
            children: [{_key: 'span', _type: 'span', marks: [], text: 'Developer audience'}],
            markDefs: [],
            style: 'normal',
          },
        ],
      },
    }
    routerState.variantId = getVariantId(variantAlphaAudience._id)
    setVariants([variantWithDescription])

    await renderDetail()

    await waitFor(() => {
      expect(screen.getByRole('heading', {level: 1, name: 'Alpha audience'})).toBeInTheDocument()
    })

    expect(screen.getByTestId('variant-description-display')).toHaveTextContent(
      'Developer audience',
    )
    // Each condition reads as a sentence, and the conditions are joined by "and".
    expect(screen.getByTestId('variant-targeting-condition-audience')).toHaveTextContent(
      'Audience is alpha',
    )
    expect(screen.getByTestId('variant-targeting-condition-locale')).toHaveTextContent(
      'Locale is en-US',
    )
    expect(screen.getByTestId('variant-detail-targeting').textContent).toMatch(/alpha\s*and\s*/)
    expect(screen.getByTestId('variant-detail-priority')).toHaveTextContent(
      `Priority ${variantAlphaAudience.priority}.`,
    )
    expect(screen.getByRole('button', {name: 'Edit definition'})).toBeInTheDocument()
    // The perspective "pin" was removed from the detail page (it's a global authoring mode that
    // belongs in perspective-bar chrome, not this management surface).
    expect(screen.queryByTestId('pin-variant-button')).not.toBeInTheDocument()
    expect(screen.getByRole('button', {name: 'All variant definitions'})).toBeInTheDocument()
    expect(screen.getByText('Appears in')).toBeInTheDocument()
    expect(screen.getByText('Type')).toBeInTheDocument()
    // Search moved out of the column-header row into the command lane; the preview column header is
    // now a plain "Document" label. The command lane (with search) stays mounted even with no
    // documents (alwaysShowCommandLane) so it doesn't pop in on load — matching the release detail table.
    expect(screen.getByText('Document')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Search documents')).toBeInTheDocument()
    expect(screen.getByText('Edited by')).toBeInTheDocument()
    expect(screen.getByText('Last edited')).toBeInTheDocument()
    // A definition with no documents says where they come from. This workspace has no Structure
    // tool, so the guidance names none and there is no button to one.
    const emptyState = screen.getByTestId('variant-documents-empty-state')
    expect(emptyState).toHaveTextContent('No documents use this variant definition yet')
    expect(emptyState).toHaveTextContent(
      'Open a document with Alpha audience selected, then press Create variant',
    )
    // One column: the targeting block under when the definition was created. The document count
    // is on the table's heading, not in a panel of its own.
    expect(screen.getByTestId('variant-detail-targeting')).toBeInTheDocument()
    expect(screen.getByTestId('variant-detail-created').textContent).toMatch(/^Created /)
    expect(screen.queryByText('Total documents')).not.toBeInTheDocument()
    expect(screen.getByTestId('variant-documents-heading')).toHaveTextContent(
      'Documents with this variant',
    )
    expect(screen.getByTestId('variant-detail-actions')).toBeInTheDocument()
  })

  it('reports the opened definition once', async () => {
    routerState.variantId = getVariantId(variantAlphaAudience._id)
    setVariants([variantAlphaAudience])

    await renderDetail()

    await screen.findByRole('heading', {level: 1, name: 'Alpha audience'})
    const openedEvents = telemetryMock.log.mock.calls.filter(
      ([event]) => event.name === 'Variant Definition Opened',
    )
    expect(openedEvents).toHaveLength(1)
  })

  it('opens the edit dialog with existing variant values', async () => {
    routerState.variantId = getVariantId(variantAlphaAudience._id)
    setVariants([variantAlphaAudience])
    const user = userEvent.setup()

    await renderDetail()

    await user.click(screen.getByRole('button', {name: 'Edit definition'}))

    await waitFor(() => {
      expect(screen.getByRole('dialog', {name: 'Edit variant definition'})).toBeInTheDocument()
    })

    expect(screen.getByTestId('variant-form-title')).toHaveValue('Alpha audience')
    expect(screen.getAllByTestId('variant-form-condition-key')).toHaveLength(2)
    expect(screen.getByTestId('save-variant-button')).toBeEnabled()
  })

  it('saves edited variant values from the dialog', async () => {
    routerState.variantId = getVariantId(variantAlphaAudience._id)
    setVariants([variantAlphaAudience])
    const user = userEvent.setup()

    await renderDetail()

    await user.click(screen.getByRole('button', {name: 'Edit definition'}))
    await user.clear(await screen.findByTestId('variant-form-title'))
    await user.type(screen.getByTestId('variant-form-title'), 'Beta audience')
    await user.type(screen.getByTestId('variant-form-description'), 'Audience for beta users')

    const conditionValues = screen.getAllByTestId('variant-form-condition-value')
    await user.clear(conditionValues[0]!)
    await user.type(conditionValues[0]!, 'beta')
    await user.click(screen.getByTestId('save-variant-button'))

    await waitFor(() => {
      expect(variantOperationsMock.updateVariant).toHaveBeenCalledWith(
        expect.objectContaining({
          conditions: [
            {_key: 'audience', _type: 'condition', name: 'audience', value: 'beta'},
            {_key: 'locale', _type: 'condition', name: 'locale', value: 'en-US'},
          ],
          metadata: expect.objectContaining({
            title: 'Beta audience',
            description: [
              expect.objectContaining({
                children: [
                  expect.objectContaining({
                    text: 'Audience for beta users',
                  }),
                ],
              }),
            ],
          }),
        }),
      )
    })

    await waitFor(() => {
      expect(
        screen.queryByRole('dialog', {name: 'Edit variant definition'}),
      ).not.toBeInTheDocument()
    })
    expect(telemetryMock.log).toHaveBeenCalledWith(
      expect.objectContaining({name: 'Variant Definition Edited'}),
      {
        location: 'variant_detail',
        titleChanged: true,
        descriptionChanged: true,
        conditionsChanged: true,
        priorityChanged: false,
      },
    )
    // The heading reflecting the new title is driven by the live `useAllVariants` store
    // subscription re-rendering the page; the static test mock doesn't re-emit, so the save itself
    // (updateVariant called with the edited values + dialog closed, asserted above) is what's
    // verified here.
  })

  it('does not save while condition rows are invalid', async () => {
    routerState.variantId = getVariantId(variantAlphaAudience._id)
    setVariants([variantAlphaAudience])
    const user = userEvent.setup()

    await renderDetail()

    await user.click(screen.getByRole('button', {name: 'Edit definition'}))
    const conditionKeys = screen.getAllByTestId('variant-form-condition-key')
    await user.clear(conditionKeys[1]!)
    await user.type(conditionKeys[1]!, 'audience')

    expect(screen.getByTestId('variant-form-condition-key-error')).toHaveTextContent(
      'Condition keys must be unique',
    )

    expect(screen.getByTestId('save-variant-button')).toBeEnabled()
    await user.click(screen.getByTestId('save-variant-button'))
    expect(variantOperationsMock.updateVariant).not.toHaveBeenCalled()
  })

  it('closes the edit dialog without saving when cancel is pressed', async () => {
    routerState.variantId = getVariantId(variantAlphaAudience._id)
    setVariants([variantAlphaAudience])
    const user = userEvent.setup()

    await renderDetail()

    await user.click(screen.getByRole('button', {name: 'Edit definition'}))
    await user.type(await screen.findByTestId('variant-form-title'), ' updated')
    await user.click(screen.getByRole('button', {name: 'Cancel'}))

    await waitFor(() => {
      expect(
        screen.queryByRole('dialog', {name: 'Edit variant definition'}),
      ).not.toBeInTheDocument()
    })
    expect(variantOperationsMock.updateVariant).not.toHaveBeenCalled()
  })

  it('closes the edit dialog without saving when the dialog close button is pressed', async () => {
    routerState.variantId = getVariantId(variantAlphaAudience._id)
    setVariants([variantAlphaAudience])
    const user = userEvent.setup()

    await renderDetail()

    await user.click(screen.getByRole('button', {name: 'Edit definition'}))
    await user.type(await screen.findByTestId('variant-form-title'), ' updated')
    await user.click(screen.getByLabelText('Close dialog'))

    await waitFor(() => {
      expect(
        screen.queryByRole('dialog', {name: 'Edit variant definition'}),
      ).not.toBeInTheDocument()
    })
    expect(variantOperationsMock.updateVariant).not.toHaveBeenCalled()
    expect(screen.getByRole('heading', {level: 1, name: 'Alpha audience'})).toBeInTheDocument()
  })

  it('shows a toast and keeps the dialog open when updating fails', async () => {
    const error = new Error('update failed')
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    variantOperationsMock.updateVariant.mockRejectedValue(error)
    routerState.variantId = getVariantId(variantAlphaAudience._id)
    setVariants([variantAlphaAudience])
    const user = userEvent.setup()

    await renderDetail()

    await user.click(screen.getByRole('button', {name: 'Edit definition'}))
    await user.type(await screen.findByTestId('variant-form-title'), ' updated')
    await user.click(screen.getByTestId('save-variant-button'))

    await waitFor(() => {
      expect(toastMock.push).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'error',
          title: 'Unable to update variant definition',
        }),
      )
    })
    expect(consoleError).toHaveBeenCalledWith(error)
    expect(screen.getByRole('dialog', {name: 'Edit variant definition'})).toBeInTheDocument()

    consoleError.mockRestore()
  })

  it('deletes the variant from the header delete button and navigates back to overview', async () => {
    routerState.variantId = getVariantId(variantAlphaAudience._id)
    setVariants([variantAlphaAudience])
    const user = userEvent.setup()

    await renderDetail()

    // Delete lives in the overflow (⋯) menu now (critical-toned), matching the Releases rail.
    await user.click(await screen.findByTestId('variant-detail-menu-button'))
    await user.click(await screen.findByTestId('delete-variant-menu-item'))
    await user.click(await screen.findByTestId('confirm-button'))

    await waitFor(() => {
      expect(variantOperationsMock.deleteVariant).toHaveBeenCalledWith(variantAlphaAudience._id)
      expect(mockNavigate).toHaveBeenCalledWith({})
    })
    expect(telemetryMock.log).toHaveBeenCalledWith(
      expect.objectContaining({name: 'Variant Definition Deleted'}),
      {location: 'variant_detail'},
    )
  })

  it('disables delete in the detail menu when the user lacks permission', async () => {
    variantPermissionsMock.checkWithPermissionGuard.mockResolvedValue(false)
    routerState.variantId = getVariantId(variantAlphaAudience._id)
    setVariants([variantAlphaAudience])
    const user = userEvent.setup()

    await renderDetail()

    await user.click(await screen.findByTestId('variant-detail-menu-button'))
    const deleteItem = await screen.findByTestId('delete-variant-menu-item')

    await waitFor(() => {
      expect(deleteItem).toBeDisabled()
    })
    await user.click(deleteItem)

    expect(screen.queryByTestId('confirm-button')).not.toBeInTheDocument()
    expect(variantOperationsMock.deleteVariant).not.toHaveBeenCalled()
  })

  it('shows a toast and stays on the detail page when deletion fails', async () => {
    const error = new Error('delete failed')
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    variantOperationsMock.deleteVariant.mockRejectedValue(error)
    routerState.variantId = getVariantId(variantAlphaAudience._id)
    setVariants([variantAlphaAudience])
    const user = userEvent.setup()

    await renderDetail()

    await user.click(await screen.findByTestId('variant-detail-menu-button'))
    await user.click(await screen.findByTestId('delete-variant-menu-item'))
    await user.click(await screen.findByTestId('confirm-button'))

    await waitFor(() => {
      expect(toastMock.push).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'error',
          title: 'Unable to delete variant definition',
        }),
      )
    })
    expect(consoleError).toHaveBeenCalledWith(error)
    expect(mockNavigate).not.toHaveBeenCalled()
    expect(screen.getByRole('heading', {level: 1, name: 'Alpha audience'})).toBeInTheDocument()

    consoleError.mockRestore()
  })

  it('duplicates the variant from the detail menu and navigates to the duplicate', async () => {
    routerState.variantId = getVariantId(variantAlphaAudience._id)
    setVariants([variantAlphaAudience])
    variantsStore = createMockVariantsStore([variantAlphaAudience])
    variantOperationsMock.createVariant.mockImplementation(async (variant) => {
      variantsStore.list(variant)
    })
    const user = userEvent.setup()

    await renderDetail()

    await user.click(await screen.findByTestId('variant-detail-menu-button'))
    await user.click(await screen.findByTestId('duplicate-variant-menu-item'))

    const dialog = await screen.findByRole('dialog', {name: 'Duplicate variant definition'})
    expect(within(dialog).getByTestId('variant-form-title')).toHaveValue(
      'Alpha audience (duplicated)',
    )

    // The copied conditions are the original's, so creating the duplicate is blocked until they differ
    await user.click(within(dialog).getByTestId('duplicate-variant-button'))
    expect(
      within(dialog).getByTestId('variant-form-conditions-duplicate-error'),
    ).toBeInTheDocument()
    expect(variantOperationsMock.createVariant).not.toHaveBeenCalled()

    const conditionValues = await within(dialog).findAllByTestId('variant-form-condition-value')
    await user.clear(conditionValues[0]!)
    await user.type(conditionValues[0]!, 'beta')
    await user.click(within(dialog).getByTestId('duplicate-variant-button'))

    await waitFor(() => {
      expect(variantOperationsMock.createVariant).toHaveBeenCalledTimes(1)
    })
    const duplicate = variantOperationsMock.createVariant.mock.calls[0]![0]
    expect(duplicate).toEqual(
      expect.objectContaining({
        conditions: [
          {_key: 'audience', _type: 'condition', name: 'audience', value: 'beta'},
          {_key: 'locale', _type: 'condition', name: 'locale', value: 'en-US'},
        ],
        priority: variantAlphaAudience.priority,
        metadata: expect.objectContaining({title: 'Alpha audience (duplicated)'}),
      }),
    )
    expect(duplicate._id).not.toBe(variantAlphaAudience._id)
    // Without documents in the original, nothing asks about copying them
    expect(
      screen.queryByRole('dialog', {name: 'Duplicate also the variant documents?'}),
    ).not.toBeInTheDocument()
    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith({variantId: getVariantId(duplicate._id)})
    })
  })

  it('shows not found when variant id does not match any document', async () => {
    routerState.variantId = getVariantId(`${VARIANT_DOCUMENTS_PATH}.missing`)
    setVariants([variantAlphaAudience])

    await renderDetail()

    await waitFor(() => {
      expect(screen.getByText('Variant definition not found')).toBeInTheDocument()
    })

    expect(
      screen.getByText('The requested variant definition could not be found.'),
    ).toBeInTheDocument()
    expect(telemetryMock.log).not.toHaveBeenCalledWith(
      expect.objectContaining({name: 'Variant Definition Opened'}),
    )
  })

  it('navigates back to overview when Back is pressed', async () => {
    routerState.variantId = getVariantId(`${VARIANT_DOCUMENTS_PATH}.missing`)
    setVariants([])
    const user = userEvent.setup()

    await renderDetail()

    await waitFor(() =>
      expect(screen.getByRole('button', {name: 'All variant definitions'})).toBeEnabled(),
    )

    await user.click(screen.getByRole('button', {name: 'All variant definitions'}))

    expect(mockNavigate).toHaveBeenCalledWith({})
  })

  it('shows a mismatch error on a condition that is not in the configured list', async () => {
    routerState.variantId = getVariantId(variantAlphaAudience._id)
    setVariants([variantAlphaAudience])

    await renderDetail({
      beta: {
        variants: {
          enabled: true,
          types: {variant: {conditions: [{name: 'locale', values: ['en-US']}]}},
        },
      },
    })

    await waitFor(() => {
      expect(screen.getByRole('heading', {level: 1, name: 'Alpha audience'})).toBeInTheDocument()
    })

    expect(screen.getByTestId('variant-condition-mismatch')).toBeInTheDocument()
  })

  it('does not show a mismatch error in freeform mode', async () => {
    routerState.variantId = getVariantId(variantAlphaAudience._id)
    setVariants([variantAlphaAudience])

    await renderDetail()

    await waitFor(() => {
      expect(screen.getByRole('heading', {level: 1, name: 'Alpha audience'})).toBeInTheDocument()
    })

    expect(screen.queryByTestId('variant-condition-mismatch')).not.toBeInTheDocument()
  })

  it('does not show a mismatch error while configured conditions are loading', async () => {
    routerState.variantId = getVariantId(variantAlphaAudience._id)
    setVariants([variantAlphaAudience])

    await renderDetail({
      beta: {
        variants: {
          enabled: true,
          types: {variant: {conditions: () => new Promise(() => undefined)}},
        },
      },
    })

    await waitFor(() => {
      expect(screen.getByRole('heading', {level: 1, name: 'Alpha audience'})).toBeInTheDocument()
    })

    expect(screen.queryByTestId('variant-condition-mismatch')).not.toBeInTheDocument()
  })

  it('does not show the migration banner for a definition in the array shape', async () => {
    routerState.variantId = getVariantId(variantAlphaAudience._id)
    setVariants([variantAlphaAudience])

    await renderDetail()

    await waitFor(() => {
      expect(screen.getByRole('heading', {level: 1, name: 'Alpha audience'})).toBeInTheDocument()
    })

    expect(screen.queryByTestId('variant-detail-migration-banner')).not.toBeInTheDocument()
  })

  it('renders legacy conditions and migrates only the definition being viewed', async () => {
    const legacyVariant = normalizeStoredVariant(legacyVariantAlphaAudience)
    routerState.variantId = getVariantId(legacyVariant._id)
    setVariants([legacyVariant, {...variantNorwegianMarket, needsMigration: true}])

    await renderDetail()

    const banner = await screen.findByTestId('variant-detail-migration-banner')
    expect(banner).toHaveTextContent(
      'This variant definition uses an outdated conditions format and needs to be migrated.',
    )
    expect(screen.getByTestId('variant-targeting-condition-audience')).toHaveTextContent(
      'Audience is alpha',
    )
    expect(screen.getByTestId('variant-targeting-condition-locale')).toHaveTextContent(
      'Locale is en-US',
    )

    const action = screen.getByTestId('variant-detail-migration-banner-action')
    await waitFor(() => expect(action).toBeEnabled())
    await userEvent.click(action)

    const dialog = await screen.findByTestId('migrate-variant-conditions-dialog')
    expect(dialog).toHaveTextContent('Migrate variant definition')
    const preview = within(dialog).getByTestId('migrate-variant-conditions-preview')
    expect(preview).toHaveTextContent('Legacy alpha audience')
    expect(preview).not.toHaveTextContent('Norwegian market')
    await userEvent.click(within(dialog).getByRole('button', {name: 'Migrate'}))

    await waitFor(() => {
      expect(variantOperationsMock.migrateVariantConditions).toHaveBeenCalledWith([legacyVariant])
    })
    expect(toastMock.push).toHaveBeenCalledWith(
      expect.objectContaining({status: 'success', title: 'Migrated 1 variant definition'}),
    )
  })
})
