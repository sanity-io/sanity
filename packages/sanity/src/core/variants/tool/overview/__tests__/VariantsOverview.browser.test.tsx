import noop from 'lodash-es/noop.js'
import {type ReactNode, useState} from 'react'
import {of} from 'rxjs'
import {VariantsModePromiseContext} from 'sanity/_singletons'
import {route, RouterProvider} from 'sanity/router'
import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {testHelpers} from '../../../../../../test/browser/testHelpers'
import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {useGlobalListenerStore} from '../../../../store/datastores'
import {ResourceCacheProvider, useResourceCache} from '../../../../store/ResourceCacheProvider'
import {useWorkspace} from '../../../../studio/workspace'
import {variantAlphaAudience, variantNorwegianMarket} from '../../../__fixtures__/variants.fixture'
import {type VariantsMode} from '../../../contexts/mode/types'
import {variantsUsEnglishLocaleBundle} from '../../../i18n'
import {type VariantStore} from '../../../store/createVariantsStore'
import {type VariantStoreState} from '../../../store/reducer'
import {VariantsOverview} from '../VariantsOverview'

const LOADED_STATE: VariantStoreState = {
  variants: new Map([
    [variantAlphaAudience._id, variantAlphaAudience],
    [variantNorwegianMarket._id, variantNorwegianMarket],
  ]),
  state: 'loaded',
}

// The mock studio's client answers every query with `null`, so the real store would never leave
// its loading state. A settled store is seeded into the resource cache instead; the document
// counts still go through the real hook, which resolves them to 0 against the mock client.
const VARIANTS_STORE: VariantStore = {
  state$: of(LOADED_STATE),
  initialState: LOADED_STATE,
  dispatch: noop,
}

// The variants plugin's provider is not mounted here; a settled mode lets the overview read it
// with `use()` without suspending.
const DEFAULT_MODE = Object.assign(Promise.resolve<VariantsMode>('default'), {
  status: 'fulfilled' as const,
  value: 'default' as const,
})

function SeededVariantsStore(props: {children: ReactNode}) {
  const {children} = props
  const workspace = useWorkspace()
  const globalListenerStore = useGlobalListenerStore()
  const resourceCache = useResourceCache()
  // Seeded during the first render so `useVariantsStore` in the children finds the settled store
  // instead of creating the real one. The cache key includes the global listener store: the real
  // store refetches on its listener, so two global listener stores must not share one variants
  // store.
  useState(() => {
    resourceCache.set({
      namespace: 'VariantsStore',
      dependencies: [workspace, globalListenerStore],
      value: VARIANTS_STORE,
    })
    return null
  })
  return children
}

// Every row links to the detail page through the tool's `:variantId` segment, which the mock
// studio's router does not know about, so the harness mounts the tool's own routes.
const router = route.create('/', [route.intents('/intent'), route.create('/:variantId')])

function VariantsOverviewHarness() {
  return (
    <TestWrapper i18nBundles={[variantsUsEnglishLocaleBundle]} schemaTypes={[]}>
      <ResourceCacheProvider>
        <SeededVariantsStore>
          <RouterProvider router={router} state={{}} onNavigate={noop}>
            <VariantsModePromiseContext value={DEFAULT_MODE}>
              <VariantsOverview />
            </VariantsModePromiseContext>
          </RouterProvider>
        </SeededVariantsStore>
      </ResourceCacheProvider>
    </TestWrapper>
  )
}

const {settleChromaticEndState} = testHelpers()

async function expectRowsSettled(count: number) {
  const table = page.getByTestId('variant-definitions-table')
  await expect.element(table).toBeVisible()
  await expect.poll(() => table.getByTestId('table-row').elements().length).toBe(count)
  // Document counts render a skeleton until the counts query settles.
  await expect.poll(() => table.element().querySelectorAll('[data-ui="Skeleton"]').length).toBe(0)
}

describe('VariantsOverview', () => {
  it('lists every variant definition with its conditions and document count', async () => {
    void render(<VariantsOverviewHarness />)

    await expectRowsSettled(2)
    await expect.element(page.getByText('Alpha audience')).toBeVisible()
    await expect.element(page.getByText('Norwegian market')).toBeVisible()

    await settleChromaticEndState()
    expect(
      page.getByTestId('variant-definitions-table').getByTestId('table-row').elements(),
    ).toHaveLength(2)
  })

  it('labels the switched view as the panel of the selected tab', async () => {
    void render(<VariantsOverviewHarness />)
    await expectRowsSettled(2)

    const panel = document.getElementById('variants-overview-view')
    expect(panel?.getAttribute('role')).toBe('tabpanel')
    expect(panel?.getAttribute('aria-labelledby')).toBe('variants-view-definitions')
    expect(panel?.contains(page.getByTestId('variant-definitions-table').element())).toBe(true)
    expect(page.getByTestId('variants-view-versions').element().getAttribute('aria-controls')).toBe(
      'variants-overview-view',
    )
  })

  it('moves focus into the add filter popover and back to its trigger on Escape', async () => {
    void render(<VariantsOverviewHarness />)

    await expectRowsSettled(2)
    const trigger = page.getByRole('button', {name: 'Add filter'})
    await userEvent.click(trigger)

    const search = page.getByLabelText('Search dimensions…')
    await expect.element(search).toBeVisible()
    await expect.element(search).toHaveFocus()
    await expect.element(trigger).toHaveAttribute('aria-expanded', 'true')

    await userEvent.keyboard('{Escape}')

    await expect.element(search).not.toBeVisible()
    await expect.element(trigger).toHaveFocus()
    await expect.element(trigger).toHaveAttribute('aria-expanded', 'false')

    await settleChromaticEndState()
    await expect.element(trigger).toHaveFocus()
  })

  it('narrows the list from the search box in the command lane', async () => {
    void render(<VariantsOverviewHarness />)

    await expectRowsSettled(2)
    const search = page.getByPlaceholder('Search variant definitions…')
    await userEvent.fill(search, 'Norwegian')

    await expect.poll(() => page.getByTestId('table-row').elements().length).toBe(1)
    await expect.element(page.getByText('Norwegian market')).toBeVisible()

    await settleChromaticEndState()
    await expect.element(search).toHaveValue('Norwegian')
  })
})
