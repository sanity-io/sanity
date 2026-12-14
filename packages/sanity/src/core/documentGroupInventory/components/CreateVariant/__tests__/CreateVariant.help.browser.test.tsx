import {configure} from '@chromatic-com/vitest'
import {type ReleaseDocument} from '@sanity/client'
import {Box} from '@sanity/ui'
import {of} from 'rxjs'
import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'
import {type ActorRefFromLogic, createActor, fromObservable, setup} from 'xstate'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {toneClassName} from '../../../../../ui-components/tones/tones'
import {activeASAPRelease} from '../../../../releases/__fixtures__/release.fixture'
import {type ReleasesReducerState} from '../../../../releases/store/reducer'
import {type VersionInfoDocumentStub} from '../../../../releases/store/types'
import {type VariantStoreState} from '../../../../variants/store/reducer'
import {type SystemVariant} from '../../../../variants/types'
import {type VariantSet} from '../../../machines/documentGroupInventoryMachine'
import {variantCreationMachine} from '../../../machines/variantCreationMachine'
import {CreateVariant} from '../CreateVariant'

// The tooltips and the source line are checked by their text, not archived.
configure({disableAutoSnapshot: true})

const GROUP_ID = 'summer-sale'

const NORDIC: SystemVariant = {
  _id: '_.variants.nordic',
  _type: 'system.variant',
  _rev: 'rev',
  _createdAt: '2026-01-01T00:00:00Z',
  _updatedAt: '2026-01-01T00:00:00Z',
  conditions: [],
  priority: 0,
  metadata: {title: 'Nordic region'},
}

function version(
  id: string,
  system: Partial<VersionInfoDocumentStub['_system']> = {},
): VersionInfoDocumentStub {
  return {
    _id: id,
    _rev: 'rev',
    _createdAt: '2026-01-01T00:00:00Z',
    _updatedAt: '2026-01-01T00:00:00Z',
    _type: 'author',
    _system: {group: {_ref: GROUP_ID, _weak: true}, ...system},
  }
}

const DEFAULT_PUBLISHED = version(GROUP_ID)
const DEFAULT_DRAFT = version(`drafts.${GROUP_ID}`, {bundleId: 'drafts'})
const NORDIC_PUBLISHED = version('nordic-published', {
  variants: [{_ref: NORDIC._id, _key: 'nordic'}],
})

/** Default is published and drafted, Nordic region is published. The ASAP release holds nothing. */
const SETS: VariantSet[] = [
  {
    key: 'published',
    name: 'Published',
    bundle: {type: 'perspective', perspective: 'published'},
    variants: [
      {id: DEFAULT_PUBLISHED._id, name: 'Default', document: DEFAULT_PUBLISHED},
      {id: NORDIC_PUBLISHED._id, name: 'Nordic region', document: NORDIC_PUBLISHED},
    ],
  },
  {
    key: 'drafts',
    name: 'Draft',
    bundle: {type: 'perspective', perspective: 'drafts'},
    variants: [{id: DEFAULT_DRAFT._id, name: 'Default', document: DEFAULT_DRAFT}],
  },
]

const VARIANTS: VariantStoreState = {variants: new Map([[NORDIC._id, NORDIC]]), state: 'loaded'}
const RELEASES: ReleasesReducerState = {
  releases: new Map<string, ReleaseDocument>([[activeASAPRelease._id, activeASAPRelease]]),
  state: 'loaded',
}

type CreationRef = ActorRefFromLogic<typeof variantCreationMachine>

/** The form's machine reports to a parent when it opens, so it runs under one. */
function createVariantCreationRef() {
  const parent = createActor(
    setup({
      actors: {
        creation: variantCreationMachine.provide({
          actors: {
            variants: fromObservable(() => of(VARIANTS)),
            releases: fromObservable(() => of(RELEASES)),
          },
        }),
      },
    }).createMachine({invoke: {id: 'creation', src: 'creation', input: {}}}),
  ).start()
  const ref = parent.getSnapshot().children.creation as ActorRefFromLogic<
    typeof variantCreationMachine
  >
  ref.send({type: 'createVariant.request'})
  return ref
}

function Harness({creationRef = createVariantCreationRef()}: {creationRef?: CreationRef}) {
  return (
    <TestWrapper schemaTypes={[]}>
      <Box className={toneClassName()} padding={3}>
        {/* Room left of the form for the tooltips, as the document pane gives it in the studio */}
        <div style={{width: 360, marginLeft: 320}}>
          <CreateVariant variantCreationRef={creationRef} sets={SETS} documentTitle="Summer sale" />
        </div>
      </Box>
    </TestWrapper>
  )
}

async function open(creationRef?: CreationRef) {
  void render(<Harness creationRef={creationRef} />)
  await expect.element(page.getByTestId('create-variant-form')).toBeVisible()
}

const FIELDS = [
  {
    testId: 'create-variant-variant-menu',
    name: 'About Variant',
    text: 'The audience this version is for',
  },
  {
    testId: 'create-variant-target-menu',
    name: 'About Add to',
    text: 'The draft or release this version joins',
  },
  {
    testId: 'create-variant-base-menu',
    name: 'About Start from',
    text: 'Pick a version to copy, then change only what should differ',
  },
]

// Closed tooltips stay mounted, so look only at the open ones
function openTooltips(): HTMLElement[] {
  return [...document.querySelectorAll<HTMLElement>('[data-ui="Tooltip"]')].filter((tooltip) =>
    tooltip.checkVisibility({visibilityProperty: true}),
  )
}
function openTooltipTexts(): string[] {
  return openTooltips().map((tooltip) => tooltip.textContent ?? '')
}

describe('Create variant form: info buttons', () => {
  it.each(FIELDS)(
    '$name is named and shows its tooltip on focus, above its button',
    async (field) => {
      await open()
      const button = page.getByRole('button', {name: field.name, exact: true})
      await expect.element(button).toBeVisible()
      await expect.element(button).toHaveAttribute('data-testid', `${field.testId}-info`)

      // A script focus shows a focus ring (and a tooltip) after a key press, as when tabbing

      await userEvent.keyboard('{Shift}')

      button.element().focus()
      await expect.poll(() => openTooltipTexts()).toEqual([field.text])
      const tooltip = page.elementLocator(openTooltips()[0])

      // Studio's standard tooltip, above the button, so it never covers the select under it
      const select = page.getByTestId(`${field.testId}-button`).element().getBoundingClientRect()
      const box = tooltip.element().getBoundingClientRect()
      expect(box.bottom).toBeLessThanOrEqual(button.element().getBoundingClientRect().top)

      // The button stays within the gap above its select
      const buttonBox = button.element().getBoundingClientRect()
      expect(buttonBox.bottom).toBeLessThanOrEqual(select.top)

      button.element().blur()
      await expect.poll(() => openTooltips().length).toBe(0)
    },
  )

  it('closes an open tooltip on Escape before it closes the form', async () => {
    const creationRef = createVariantCreationRef()
    await open(creationRef)
    const button = page.getByRole('button', {name: 'About Add to', exact: true})
    // A script focus shows a focus ring (and a tooltip) after a key press, as when tabbing
    await userEvent.keyboard('{Shift}')
    button.element().focus()
    await expect.poll(() => openTooltipTexts()).toEqual([FIELDS[1].text])

    // The first Escape is the tooltip's
    await userEvent.keyboard('{Escape}')
    await expect.poll(() => openTooltipTexts()).toEqual([])
    expect(creationRef.getSnapshot().matches('active')).toBe(true)

    // The second one closes the form (the harness keeps rendering it; the machine is what closes)
    await userEvent.keyboard('{Escape}')
    await expect.poll(() => creationRef.getSnapshot().matches('idle')).toBe(true)
  })

  it('closes the form on the second Escape after a hovered tooltip, with the focus elsewhere', async () => {
    const creationRef = createVariantCreationRef()
    await open(creationRef)
    // The focus is on a select, not on the info button
    // A script focus shows a focus ring (and a tooltip) after a key press, as when tabbing
    await userEvent.keyboard('{Shift}')
    page.getByTestId('create-variant-target-menu-button').element().focus()
    await userEvent.hover(page.getByRole('button', {name: 'About Start from', exact: true}))
    await expect.poll(() => openTooltipTexts()).toEqual([FIELDS[2].text])

    await userEvent.keyboard('{Escape}')
    await expect.poll(() => openTooltipTexts()).toEqual([])
    expect(creationRef.getSnapshot().matches('active')).toBe(true)

    // The pointer is still on the button, but its tooltip is closed
    await userEvent.keyboard('{Escape}')
    await expect.poll(() => creationRef.getSnapshot().matches('idle')).toBe(true)
  })

  it('keeps a focused tooltip open to Escape when another info button is hovered and left', async () => {
    const creationRef = createVariantCreationRef()
    await open(creationRef)
    // A script focus shows a focus ring (and a tooltip) after a key press, as when tabbing
    await userEvent.keyboard('{Shift}')
    page.getByRole('button', {name: 'About Add to', exact: true}).element().focus()
    await expect.poll(() => openTooltipTexts()).toEqual([FIELDS[1].text])
    await userEvent.hover(page.getByRole('button', {name: 'About Start from', exact: true}))
    await userEvent.unhover(page.getByRole('button', {name: 'About Start from', exact: true}))

    // The first Escape is still the focused tooltip's
    await userEvent.keyboard('{Escape}')
    await expect.poll(() => openTooltipTexts()).toEqual([])
    expect(creationRef.getSnapshot().matches('active')).toBe(true)
  })

  it('shows a tooltip on hover', async () => {
    await open()
    await userEvent.hover(page.getByRole('button', {name: 'About Start from', exact: true}))
    await expect.poll(() => openTooltipTexts()).toEqual([FIELDS[2].text])
  })

  it('leaves the selects named by their titles alone', async () => {
    await open()
    await expect
      .element(page.getByTestId('create-variant-base-menu-button'))
      .toHaveAccessibleName('Start from Default · Draft')
  })
})

describe('Create variant form: Start from selects the version the studio falls back to', () => {
  const value = page.getByTestId('create-variant-base-menu-value')

  async function pick(testId: string, name: string) {
    await page.getByTestId(`${testId}-button`).click()
    await page.getByRole('menuitemradio', {name}).click()
    await expect.element(page.getByTestId(`${testId}-value`)).toHaveTextContent(name)
  }

  it('follows Variant and Add to, and never starts empty', async () => {
    await open()
    // No variant yet, in Drafts: the Default draft
    await expect.element(value).toHaveTextContent('Default · Draft')

    // A release with no version of the document falls back to the Default draft
    await pick('create-variant-target-menu', activeASAPRelease.metadata.title!)
    await expect.element(value).toHaveTextContent('Default · Draft')

    // A variant that is published starts from its published version
    await pick('create-variant-target-menu', 'Drafts')
    await pick('create-variant-variant-menu', 'Nordic region')
    await expect.element(value).toHaveTextContent('Nordic region · Published')
  })

  it('keeps a version picked by hand', async () => {
    await open()
    await pick('create-variant-base-menu', 'Default · Published')
    await pick('create-variant-target-menu', activeASAPRelease.metadata.title!)
    await expect.element(value).toHaveTextContent('Default · Published')
  })
})
