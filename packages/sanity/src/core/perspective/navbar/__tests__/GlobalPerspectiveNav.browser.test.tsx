import {configure} from '@chromatic-com/vitest'
import {UsersIcon} from '@sanity/icons/Users'
import {BoundaryElementProvider, Card} from '@sanity/ui'
import noop from 'lodash-es/noop.js'
import {type ReactNode} from 'react'
import {route, RouterProvider} from 'sanity/router'
import {Flex} from 'ui5'
import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {page} from 'vitest/browser'

import {expectStable} from '../../../../../test/browser/testHelpers'
import {TestWrapper} from '../../../../../test/browser/TestWrapper'
import {Button} from '../../../../ui-components/button/Button'
import {GlobalPerspectiveNav} from '../GlobalPerspectiveNav'
import {ReleasesNav} from '../releases/ReleasesNav'
import {VariantsStudioNavbarFallback} from '../variants/VariantsStudioNavbarLayout'

// The nav links to the releases tool (`{tool: 'releases', releases: {}}`), so the router needs tool routes.
const router = route.create('/', [
  route.intents('/intent'),
  route.create('/:tool', [route.scope('releases', '/*')]),
])

// The open menu is a measurement, not a visual state worth archiving.
configure({disableAutoSnapshot: true})

/**
 * The open popover of the releases menu: `@sanity/ui` keeps closed menus mounted and hidden,
 * so the open one is picked by visibility.
 */
async function openReleasesMenu(): Promise<HTMLElement> {
  const trigger = page.getByTestId('global-perspective-menu-button')
  await expect.element(trigger).toBeVisible()
  await trigger.click()
  let popover: HTMLElement | undefined
  await expect
    .poll(() => {
      popover = [...document.querySelectorAll<HTMLElement>('[data-ui="MenuButton__popover"]')].find(
        (element) => element.checkVisibility(),
      )
      return popover
    })
    .toBeDefined()
  if (!popover) throw new Error('open releases menu not found')
  return popover
}

describe('GlobalPerspectiveNav', () => {
  // In the studio the navbar sits outside every `BoundaryElementProvider` (structure panes provide
  // their own, which is why the test wrapper's pane is reset here). Without one, the menus'
  // size middleware measured against the chip's clipping ancestors (`overflow: hidden`) and
  // the menus opened 0px tall. `fullWidth` is the mobile nav drawer's layout of the same nav.
  // Releases only: in the studio its trigger has no clipping ancestor, but here the test pane
  // clips it, so the case checks that the nav brings its own boundary whatever it is rendered in.
  it.each([
    {name: 'with variants', betaFeatures: {variants: {enabled: true}}, fullWidth: false},
    {
      name: 'with variants, in the nav drawer',
      betaFeatures: {variants: {enabled: true}},
      fullWidth: true,
    },
    {name: 'with releases only', betaFeatures: undefined, fullWidth: false},
  ])('opens the releases menu with room for its items $name', async ({betaFeatures, fullWidth}) => {
    void render(
      <TestWrapper schemaTypes={[]} betaFeatures={betaFeatures}>
        <RouterProvider router={router} state={{}} onNavigate={noop}>
          <BoundaryElementProvider element={null}>
            <div style={{display: 'flex', flexDirection: fullWidth ? 'column' : 'row', gap: 4}}>
              <GlobalPerspectiveNav fullWidth={fullWidth} />
            </div>
          </BoundaryElementProvider>
        </RouterProvider>
      </TestWrapper>,
    )

    const popover = await openReleasesMenu()
    await expect.poll(() => popover.getBoundingClientRect().height).toBeGreaterThan(100)
    expect(parseFloat(popover.style.maxHeight || 'Infinity')).toBeGreaterThan(100)
    const drafts = [...popover.querySelectorAll('[role="menuitem"]')].find((item) =>
      item.textContent?.includes('Drafts'),
    )
    if (!drafts) throw new Error('Drafts menu item not found')
    expect(drafts.getBoundingClientRect().height).toBeGreaterThan(0)
  })

  // A document's variant is picked in its own header, so the navbar shows no variant picker,
  // not even while the picker's chunk would load
  it('shows no variant picker when variants are enabled', async () => {
    void render(
      <TestWrapper schemaTypes={[]} betaFeatures={{variants: {enabled: true}}}>
        <RouterProvider router={router} state={{}} onNavigate={noop}>
          <GlobalPerspectiveNav />
        </RouterProvider>
      </TestWrapper>,
    )

    await expect.element(page.getByTestId('global-perspective-menu-button')).toBeVisible()
    expect(document.querySelector('[data-testid^="variants-nav-"]')).toBeNull()
  })

  it.each([
    {name: 'with variants', betaFeatures: {variants: {enabled: true}}, listed: true},
    {name: 'with releases only', betaFeatures: undefined, listed: false},
  ])(
    'lists the variant definition links at the foot of the releases menu $name',
    async ({betaFeatures, listed}) => {
      void render(
        <TestWrapper schemaTypes={[]} betaFeatures={betaFeatures}>
          <RouterProvider router={router} state={{}} onNavigate={noop}>
            <GlobalPerspectiveNav />
          </RouterProvider>
        </TestWrapper>,
      )

      const popover = await openReleasesMenu()
      const viewAll = popover.querySelector('[data-testid="view-variant-definitions-menu-item"]')
      if (listed) {
        expect(viewAll).toHaveTextContent('View variant definitions')
        await expect
          .poll(() => popover.querySelector('[data-testid="new-variant-definition-menu-item"]'))
          .toHaveTextContent('New variant definition')
        // The links first, then the two actions that create something, side by side
        const order = [
          'scheduled-drafts-menu-item',
          'view-content-releases-menu-item',
          'view-variant-definitions-menu-item',
          'create-new-release-button',
          'new-variant-definition-menu-item',
        ].map((testId) => popover.querySelector(`[data-testid="${testId}"]`))
        for (let index = 1; index < order.length; index++) {
          expect(
            order[index - 1]!.compareDocumentPosition(order[index]!) &
              Node.DOCUMENT_POSITION_FOLLOWING,
          ).toBeTruthy()
        }
      } else {
        expect(viewAll).toBeNull()
      }
    },
  )

  // The navbar's padded card and right cluster, with a bleed icon button like its other items.
  // The pickers must fit the row those buttons set, so enabling variants keeps the navbar height.
  function NavbarRow(props: {children?: ReactNode; testId: string}) {
    return (
      <Card data-testid={props.testId} padding={3}>
        <Flex alignItems="center" gap={1} justifyContent="flex-end">
          <Button icon={UsersIcon} mode="bleed" tooltipProps={null} />
          {props.children}
        </Flex>
      </Card>
    )
  }

  it.each([
    {
      name: 'with variants',
      betaFeatures: {variants: {enabled: true}},
      ready: 'global-perspective-menu-button',
      pickers: <GlobalPerspectiveNav />,
    },
    {
      name: 'with variants, while the filters load',
      betaFeatures: {variants: {enabled: true}},
      ready: 'variants-nav-fallback',
      pickers: (
        <>
          <VariantsStudioNavbarFallback variantSelections={[]} />
          <ReleasesNav showDetailLinks withReleasesToolButton />
        </>
      ),
    },
    {
      name: 'with releases only',
      betaFeatures: undefined,
      ready: 'global-perspective-menu-button',
      pickers: <GlobalPerspectiveNav />,
    },
  ])('keeps the navbar height of its buttons $name', async ({betaFeatures, ready, pickers}) => {
    void render(
      <TestWrapper schemaTypes={[]} betaFeatures={betaFeatures}>
        <RouterProvider router={router} state={{}} onNavigate={noop}>
          <NavbarRow testId="buttons-only" />
          <NavbarRow testId="with-pickers">{pickers}</NavbarRow>
        </RouterProvider>
      </TestWrapper>,
    )

    await expect.element(page.getByTestId(ready)).toBeVisible()
    const height = (testId: string) =>
      Math.round(page.getByTestId(testId).element().getBoundingClientRect().height)
    const [buttonsOnly, withPickers] = (
      await expectStable(() => `${height('buttons-only')}|${height('with-pickers')}`)
    ).split('|')
    expect(withPickers).toBe(buttonsOnly)
  })
})
