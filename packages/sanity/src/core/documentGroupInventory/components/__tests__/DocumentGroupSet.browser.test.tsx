import {type ReleaseDocument} from '@sanity/client'
import {defineField, defineType} from '@sanity/types'
import {describe, expect, it, vi} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {isShown, testHelpers} from '../../../../../test/browser/testHelpers'
import {TestWrapper} from '../../../../../test/browser/TestWrapper'
import {Button} from '../../../../ui-components/button/Button'
import {type WorkspaceOptions} from '../../../config/types'
import {activeASAPRelease} from '../../../releases/__fixtures__/release.fixture'
import {type VersionInfoDocumentStub} from '../../../releases/store/types'
import {type Variant} from '../../machines/selectionMachine'
import {type ServedVersion} from '../../utils/resolveServedVersion'
import {type GroupSelectionState} from '../../utils/selection'
import {DocumentGroupEntry} from '../DocumentGroupEntry'
import {DocumentGroupSet} from '../DocumentGroupSet'
import {VariantCheckbox} from '../VariantSet/VariantCheckbox'

const PUBLISHED_ID = 'set-document'
const DOCUMENT_TYPE = 'author'
const SET_NAME = activeASAPRelease.metadata.title
const RELEASES = new Map<string, ReleaseDocument>([[activeASAPRelease._id, activeASAPRelease]])

const SCHEMA_TYPES = [
  defineType({
    name: DOCUMENT_TYPE,
    type: 'document',
    fields: [defineField({name: 'name', type: 'string'})],
  }),
]

function variant(id: string, name: string): Variant {
  return {
    id,
    name,
    releaseDocument: activeASAPRelease,
    document: {
      _id: id,
      _rev: 'rev',
      _createdAt: '2026-01-01T00:00:00.000Z',
      _updatedAt: '2026-01-01T00:00:00.000Z',
      _type: DOCUMENT_TYPE,
      _system: {
        group: {_ref: PUBLISHED_ID, _weak: true},
        bundleId: activeASAPRelease.name,
        release: {_ref: activeASAPRelease._id, _weak: true},
      },
    },
  }
}

const SUMMER_SALE = variant(`versions.${activeASAPRelease.name}.summer.${PUBLISHED_ID}`, 'Summer')
const WINTER_SALE = variant(`versions.${activeASAPRelease.name}.winter.${PUBLISHED_ID}`, 'Winter')
const VARIANTS = [SUMMER_SALE, WINTER_SALE]

const NOTHING_SELECTED: ReadonlySet<string> = new Set()
const NOOP = () => undefined

/**
 * Renders a set the way the inventory's `Select` does: the set header and each
 * version row lead with a checkbox, always there.
 */
function SetHarness({
  selectedIds = NOTHING_SELECTED,
  selectionState = 'unchecked',
  onCheckedChange = NOOP,
  onPrimaryAction = NOOP,
  onToggle = NOOP,
  readOnly,
  locked,
  editingId,
  servedVersion,
  showStatusBadges,
  count,
  releases = RELEASES,
  variants = VARIANTS,
}: {
  releases?: Map<string, ReleaseDocument>
  variants?: Variant[]
  count?: number
  editingId?: string
  servedVersion?: ServedVersion
  showStatusBadges?: boolean
  selectedIds?: ReadonlySet<string>
  selectionState?: GroupSelectionState
  onCheckedChange?: (checked: boolean) => void
  onPrimaryAction?: (entry: Variant) => void
  onToggle?: (entry: Variant) => void
  readOnly?: boolean
  locked?: boolean
}) {
  return (
    <TestWrapper schemaTypes={SCHEMA_TYPES}>
      <DocumentGroupSet
        name={SET_NAME}
        count={count}
        bundle={{type: 'perspective', perspective: activeASAPRelease}}
        selectionState={selectionState}
        onCheckedChange={onCheckedChange}
        readOnly={readOnly}
        locked={locked}
      >
        {variants.map((entry) => (
          <DocumentGroupEntry
            key={entry.id}
            variant={entry}
            releases={releases}
            isSelected={entry.id === editingId}
            servedStatus={servedVersion?.id === entry.id ? servedVersion.status : undefined}
            showStatusBadges={showStatusBadges}
            onPrimaryAction={() => onPrimaryAction(entry)}
            leading={
              readOnly ? undefined : (
                <VariantCheckbox
                  label={`Select ${entry.name}`}
                  tabbable={false}
                  checked={selectedIds.has(entry.id)}
                  locked={locked}
                  onChange={() => onToggle(entry)}
                />
              )
            }
          />
        ))}
      </DocumentGroupSet>
    </TestWrapper>
  )
}

function stub(id: string, bundleId?: string): VersionInfoDocumentStub {
  return {
    _id: id,
    _rev: 'rev',
    _createdAt: '2026-01-01T00:00:00.000Z',
    _updatedAt: new Date().toISOString(),
    _type: DOCUMENT_TYPE,
    _system: {group: {_ref: PUBLISHED_ID, _weak: true}, bundleId},
  }
}

const DRAFT: Variant = {
  id: `drafts.${PUBLISHED_ID}`,
  name: 'Draft',
  document: stub(`drafts.${PUBLISHED_ID}`, 'drafts'),
}
const PUBLISHED: Variant = {id: PUBLISHED_ID, name: 'Published', document: stub(PUBLISHED_ID)}
const VARIANT_DRAFT: Variant = {
  id: `drafts.variant.${PUBLISHED_ID}`,
  name: 'New customers',
  document: {
    ...stub(`drafts.variant.${PUBLISHED_ID}`, 'drafts'),
    _system: {
      group: {_ref: PUBLISHED_ID, _weak: true},
      bundleId: 'drafts',
      variants: [{_key: 'variant', _ref: '_.variants.new-customers'}],
    },
  },
}

/** A set of the draft and published versions, outside any release. */
const VARIANTS_ON: WorkspaceOptions['beta'] = {variants: {enabled: true}}

function UnreleasedHarness({
  versions = [DRAFT, PUBLISHED],
  variantsEnabled = true,
}: {
  versions?: Variant[]
  variantsEnabled?: boolean
}) {
  return (
    <TestWrapper
      schemaTypes={SCHEMA_TYPES}
      betaFeatures={variantsEnabled ? VARIANTS_ON : undefined}
    >
      <DocumentGroupSet
        name="Unreleased"
        selectionState="unchecked"
        onCheckedChange={NOOP}
        readOnly
      >
        {versions.map((entry) => (
          <DocumentGroupEntry
            key={entry.id}
            variant={entry}
            releases={RELEASES}
            documentVersions={versions.map((version) => version.document)}
            onPrimaryAction={NOOP}
          />
        ))}
      </DocumentGroupSet>
    </TestWrapper>
  )
}

function getSecondaryLine(row: HTMLElement): HTMLElement {
  const line = row.querySelector<HTMLElement>('[data-testid="version-secondary-line"]')

  if (!line) {
    throw new Error('Expected the row to render a secondary line')
  }

  return line
}

function getSet(): HTMLElement {
  const set = document.querySelector<HTMLElement>(`[data-variant-set="${SET_NAME}"]`)

  if (!set) {
    throw new Error(`Expected the "${SET_NAME}" set to have rendered`)
  }

  return set
}

/** Whether a checkbox is checked. */
function isChecked(checkbox: HTMLElement | null | undefined): boolean {
  return checkbox?.getAttribute('aria-checked') === 'true'
}

/** Whether a checkbox is partly checked. */
function isIndeterminate(checkbox: HTMLElement): boolean {
  return checkbox.getAttribute('aria-checked') === 'mixed'
}

/** The set's own checkbox, or `null` when the set renders none. */
function getSetCheckbox(): HTMLElement | null {
  return getSet().querySelector<HTMLElement>('header [role="checkbox"]')
}

function getSetIcon(): HTMLElement {
  const icon = getSet().querySelector<HTMLElement>('header .variant-set-icon')

  if (!icon) {
    throw new Error('Expected the set to render its icon')
  }

  return icon
}

function getRow(entry: Variant, setName?: string): HTMLElement {
  const root = setName
    ? document.querySelector<HTMLElement>(`[data-variant-set="${setName}"]`)
    : getSet()
  const row = root?.querySelector<HTMLElement>(`[data-variant-name="${entry.name}"]`)

  if (!row) {
    throw new Error(`Expected the "${entry.name}" row to have rendered`)
  }

  return row
}

function getRowCheckbox(entry: Variant): HTMLElement {
  const checkbox = getRow(entry).querySelector<HTMLElement>('[role="checkbox"]')

  if (!checkbox) {
    throw new Error(`Expected the "${entry.name}" row to render a checkbox`)
  }

  return checkbox
}

describe('DocumentGroupSet', () => {
  it('hides every checkbox at rest in a reserved gutter, with the set mark in the trailing column', async () => {
    const {settleChromaticEndState} = testHelpers()
    void render(<SetHarness />)

    await expect.element(page.getByText(SET_NAME)).toBeVisible()
    await settleChromaticEndState()

    // Hidden, but still taking up its gutter, so nothing moves when it shows
    for (const checkbox of [getSetCheckbox()!, ...VARIANTS.map(getRowCheckbox)]) {
      expect(getComputedStyle(checkbox.closest('.selection-checkbox')!).visibility).toBe('hidden')
      expect(checkbox.getBoundingClientRect().width).toBeGreaterThan(0)
    }
    expect(isShown(getSetIcon())).toBe(true)
    // The mark trails: its column ends at the set's 12px padding
    expect(
      Math.round(
        getSet().getBoundingClientRect().right - getSetIcon().getBoundingClientRect().right,
      ),
    ).toBe(12)
    expect(getSetIcon().getBoundingClientRect().left).toBeGreaterThan(
      getSet().querySelector('header .variant-set-text')!.getBoundingClientRect().left,
    )
  })

  it('shows the set checkbox while the set heading is hovered, without moving the set mark', async () => {
    void render(<SetHarness />)

    await expect.element(page.getByText(SET_NAME)).toBeVisible()
    const before = getSetIcon().getBoundingClientRect()
    await userEvent.hover(page.elementLocator(getSet().querySelector('header')!))

    await expect.poll(() => isShown(getSetCheckbox()!)).toBe(true)
    expect(getSetIcon().getBoundingClientRect()).toEqual(before)
  })

  it("shows a row's checkbox while that row is hovered, and only that row's", async () => {
    void render(<SetHarness />)

    await expect.element(page.getByText(SET_NAME)).toBeVisible()
    await userEvent.hover(page.elementLocator(getRow(SUMMER_SALE)))

    await expect.poll(() => isShown(getRowCheckbox(SUMMER_SALE))).toBe(true)
    expect(isShown(getRowCheckbox(WINTER_SALE))).toBe(false)
  })

  it('makes the set toggle, the set checkbox and each row tab stops, but not the row checkboxes', async () => {
    void render(<SetHarness />)

    await expect.element(page.getByText(SET_NAME)).toBeVisible()

    // The header's collapse toggle, then its checkbox, which shows as focus enters the header. Then
    // each row: the row is the tab stop, and Space on it toggles its checkbox.
    await userEvent.tab()
    expect(document.activeElement).toBe(getSet().querySelector('header .group-toggle'))
    await userEvent.tab()
    expect(document.activeElement).toBe(getSetCheckbox())
    expect(isShown(getSetCheckbox()!)).toBe(true)
    await userEvent.tab()
    await expect.element(page.getByRole('button', {name: SUMMER_SALE.name})).toHaveFocus()
    // The focused row shows its checkbox
    expect(isShown(getRowCheckbox(SUMMER_SALE))).toBe(true)
    await userEvent.tab()
    await expect.element(page.getByRole('button', {name: WINTER_SALE.name})).toHaveFocus()
    expect(getRowCheckbox(SUMMER_SALE).tabIndex).toBe(-1)
  })

  it('names each checkbox after what it selects', async () => {
    void render(<SetHarness />)

    await expect.element(page.getByText(SET_NAME)).toBeVisible()
    expect(getSetCheckbox()).toHaveAttribute('aria-label', `Select all in ${SET_NAME}`)
    expect(getRowCheckbox(SUMMER_SALE)).toHaveAttribute('aria-label', `Select ${SUMMER_SALE.name}`)
    // Announced once shown
    await userEvent.hover(page.elementLocator(getRow(SUMMER_SALE)))
    await expect
      .element(page.getByRole('checkbox', {name: `Select ${SUMMER_SALE.name}`}))
      .toBeInTheDocument()
  })

  it('toggles a version checkbox with the pointer instead of activating its row', async () => {
    const {settleChromaticEndState} = testHelpers()
    const onPrimaryAction = vi.fn<(entry: Variant) => void>()
    const onToggle = vi.fn<(entry: Variant) => void>()
    void render(<SetHarness onPrimaryAction={onPrimaryAction} onToggle={onToggle} />)

    await expect.element(page.getByText(SET_NAME)).toBeVisible()
    await userEvent.hover(page.elementLocator(getRow(SUMMER_SALE)))

    // The row's primary action is an invisible overlay spanning the whole row,
    // and it follows the checkbox in the tree. The checkbox must still be the
    // topmost element under the pointer.
    const checkbox = getRowCheckbox(SUMMER_SALE)
    const bounds = checkbox.getBoundingClientRect()
    expect(
      document.elementFromPoint(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2),
    ).toBe(checkbox)

    await userEvent.click(page.elementLocator(checkbox))
    expect(onToggle).toHaveBeenCalledExactlyOnceWith(SUMMER_SALE)
    expect(onPrimaryAction).not.toHaveBeenCalled()

    // The rest of the row still activates the primary action.
    await userEvent.click(page.getByRole('button', {name: SUMMER_SALE.name}))
    expect(onPrimaryAction).toHaveBeenCalledExactlyOnceWith(SUMMER_SALE)
    expect(onToggle).toHaveBeenCalledOnce()

    await settleChromaticEndState()
  })

  it('shows a partly selected set as indeterminate', async () => {
    const {settleChromaticEndState} = testHelpers()
    void render(
      <SetHarness selectedIds={new Set([SUMMER_SALE.id])} selectionState="indeterminate" />,
    )

    await expect.element(page.getByText(SET_NAME)).toBeVisible()
    await settleChromaticEndState()

    expect(getSetCheckbox()).not.toBeChecked()
    expect(isIndeterminate(getSetCheckbox()!)).toBe(true)
    expect(getRowCheckbox(SUMMER_SALE)).toBeChecked()
    expect(getRowCheckbox(WINTER_SALE)).not.toBeChecked()
  })

  it('reports the whole set as selected or deselected from its checkbox', async () => {
    const onCheckedChange = vi.fn<(checked: boolean) => void>()
    const {rerender} = await render(
      <SetHarness
        selectedIds={new Set([SUMMER_SALE.id])}
        selectionState="indeterminate"
        onCheckedChange={onCheckedChange}
      />,
    )

    await expect.element(page.getByText(SET_NAME)).toBeVisible()
    await userEvent.hover(page.elementLocator(getSet().querySelector('header')!))
    await userEvent.click(page.elementLocator(getSetCheckbox()!))
    expect(onCheckedChange).toHaveBeenLastCalledWith(true)

    await rerender(
      <SetHarness
        selectedIds={new Set(VARIANTS.map(({id}) => id))}
        selectionState="checked"
        onCheckedChange={onCheckedChange}
      />,
    )

    await expect.poll(() => isChecked(getSetCheckbox())).toBe(true)
    await userEvent.hover(page.elementLocator(getSet().querySelector('header')!))
    await userEvent.click(page.elementLocator(getSetCheckbox()!))
    expect(onCheckedChange).toHaveBeenLastCalledWith(false)
  })

  it('locks the set checkbox while the selection is frozen', async () => {
    const {settleChromaticEndState} = testHelpers()
    void render(
      <SetHarness selectedIds={new Set([SUMMER_SALE.id])} selectionState="indeterminate" locked />,
    )

    await expect.element(page.getByText(SET_NAME)).toBeVisible()
    await userEvent.hover(page.elementLocator(getSet().querySelector('header')!))
    await expect.poll(() => isShown(getSetCheckbox()!)).toBe(true)
    await settleChromaticEndState()

    expect(getSetCheckbox()).toBeDisabled()
  })

  it('hides the Editing and Served badges by default, for the Open Beta', async () => {
    const {settleChromaticEndState} = testHelpers()
    void render(
      <SetHarness
        editingId={SUMMER_SALE.id}
        servedVersion={{id: WINTER_SALE.id, status: 'secondary'}}
      />,
    )

    await expect.element(page.getByText(SET_NAME)).toBeVisible()
    await settleChromaticEndState()

    expect(getSet().querySelector('[data-badge]')).toBeNull()
    expect(getRow(SUMMER_SALE).textContent).not.toContain('Editing')
    expect(getRow(WINTER_SALE).textContent).not.toContain('Served')
    // Without the badge, the row carries no description of it either
    expect(getRow(WINTER_SALE).querySelector('.primary-action')).not.toHaveAttribute(
      'aria-describedby',
    )
  })

  it('badges the served version alongside the version being edited', async () => {
    const {settleChromaticEndState} = testHelpers()
    void render(
      <SetHarness
        editingId={SUMMER_SALE.id}
        servedVersion={{id: SUMMER_SALE.id, status: 'primary'}}
        showStatusBadges
      />,
    )

    await expect.element(page.getByText('Served', {exact: true})).toBeVisible()
    await settleChromaticEndState()

    expect(getRow(SUMMER_SALE).dataset.served).toBe('primary')
    expect(getRow(SUMMER_SALE).textContent).toContain('Editing')
    expect(getRow(WINTER_SALE).dataset.served).toBeUndefined()
    expect(getRow(WINTER_SALE).textContent).not.toContain('Served')
  })

  it('badges the base version served instead when the selected variant is missing', async () => {
    const {settleChromaticEndState} = testHelpers()
    void render(
      <SetHarness
        editingId={SUMMER_SALE.id}
        servedVersion={{id: WINTER_SALE.id, status: 'secondary'}}
        showStatusBadges
      />,
    )

    await expect.element(page.getByText('Served instead', {exact: true})).toBeVisible()
    await settleChromaticEndState()

    expect(getRow(WINTER_SALE).dataset.served).toBe('secondary')
    expect(getRow(WINTER_SALE).textContent).not.toContain('Editing')
    expect(getRow(SUMMER_SALE).dataset.served).toBeUndefined()
    expect(getRow(SUMMER_SALE).textContent).not.toContain('Served')
  })

  it('renders no set checkbox in read-only mode, where versions cannot be selected', async () => {
    const {settleChromaticEndState} = testHelpers()
    void render(<SetHarness readOnly />)

    await expect.element(page.getByText(SET_NAME)).toBeVisible()
    await userEvent.hover(page.elementLocator(getSet().querySelector('header')!))

    expect(getSetCheckbox()).toBeNull()
    expect(isShown(getSetIcon())).toBe(true)
    // With no checkbox gutter, the text starts at the set's padding, and the mark still trails
    expect(
      Math.round(
        getSet().querySelector('header .variant-set-text')!.getBoundingClientRect().left -
          getSet().getBoundingClientRect().left,
      ),
    ).toBe(12)
    expect(
      Math.round(
        getSet().getBoundingClientRect().right - getSetIcon().getBoundingClientRect().right,
      ),
    ).toBe(12)

    await settleChromaticEndState()
  })
  it('counts the versions in the set header', async () => {
    const {settleChromaticEndState} = testHelpers()
    void render(<SetHarness count={VARIANTS.length} />)

    await expect.element(page.getByTestId('variant-set-count')).toHaveTextContent('2')
    await settleChromaticEndState()
  })

  it('says when a release version goes out', async () => {
    const {settleChromaticEndState} = testHelpers()
    void render(<SetHarness />)

    await expect.element(page.getByText(SET_NAME)).toBeVisible()
    await settleChromaticEndState()

    expect(getSecondaryLine(getRow(SUMMER_SALE)).textContent).toBe('As soon as possible')
  })

  it('renders no status track, and still renders a row whose release document is not found', async () => {
    const {settleChromaticEndState} = testHelpers()
    // Neither the variant nor the release list carries the release document.
    // Edited after it was created, so the status line reads "Edited" rather than "Created".
    const withoutRelease = {
      ...SUMMER_SALE,
      releaseDocument: undefined,
      document: {...SUMMER_SALE.document, _updatedAt: '2026-01-02T00:00:00.000Z'},
    }
    void render(<SetHarness releases={new Map()} variants={[withoutRelease]} />)

    await expect.element(page.getByText(SET_NAME)).toBeVisible()
    await settleChromaticEndState()

    expect(getRow(SUMMER_SALE).querySelector('[data-testid="version-status"]')).toBeNull()
    expect(getSecondaryLine(getRow(SUMMER_SALE)).textContent).toMatch(/^Edited /)
  })

  it('says when a version outside a release was edited or published', async () => {
    const {settleChromaticEndState} = testHelpers()
    void render(<UnreleasedHarness />)

    await expect.element(page.getByText('Unreleased')).toBeVisible()
    await settleChromaticEndState()

    const draftRow = document.querySelector<HTMLElement>('[data-variant-name="Draft"]')!
    const publishedRow = document.querySelector<HTMLElement>('[data-variant-name="Published"]')!

    // The document has a published version, so the draft's line says nothing more than when
    expect(getSecondaryLine(draftRow).textContent).toMatch(/^Edited [^·]*$/)
    expect(getSecondaryLine(publishedRow).textContent).toMatch(/^Published /)
  })

  it('says a draft that was never published is not published yet', async () => {
    const {settleChromaticEndState} = testHelpers()
    void render(<UnreleasedHarness versions={[DRAFT]} />)

    await expect.element(page.getByText('Unreleased')).toBeVisible()
    await settleChromaticEndState()

    expect(getSecondaryLine(getRow(DRAFT, 'Unreleased')).textContent).toMatch(
      /^Edited .* · not published yet$/,
    )
  })

  it('leads a variant row with the variant diamond, and leaves a Default row empty at the same width', async () => {
    const {settleChromaticEndState} = testHelpers()
    void render(<UnreleasedHarness versions={[DRAFT, VARIANT_DRAFT, PUBLISHED]} />)

    await expect.element(page.getByText('Unreleased')).toBeVisible()
    await settleChromaticEndState()

    const variantMark = getRow(VARIANT_DRAFT, 'Unreleased').querySelector<HTMLElement>(
      '.variant-mark',
    )!
    const defaultMark = getRow(DRAFT, 'Unreleased').querySelector<HTMLElement>('.variant-mark')!

    expect(variantMark.querySelector('[data-ui="StatusMark"][data-mark="variant"]')).not.toBeNull()
    expect(defaultMark.querySelector('svg')).toBeNull()
    // Reserved, so the names line up
    expect(defaultMark.getBoundingClientRect().width).toBe(
      variantMark.getBoundingClientRect().width,
    )
    // The shared leading column, the width of the navbar menus' leading column
    expect(defaultMark.getBoundingClientRect().width).toBe(21)
    // The column spans the row, and the diamond is centred on the whole row
    const text = variantMark.parentElement!.getBoundingClientRect()
    const diamond = variantMark.querySelector('svg')!.getBoundingClientRect()
    expect(Math.abs(diamond.top + diamond.height / 2 - (text.top + text.height / 2))).toBeLessThan(
      1,
    )
  })

  it('draws no variant diamond with Content Variants off', async () => {
    const {settleChromaticEndState} = testHelpers()
    void render(
      <UnreleasedHarness versions={[DRAFT, VARIANT_DRAFT, PUBLISHED]} variantsEnabled={false} />,
    )

    await expect.element(page.getByText('Unreleased')).toBeVisible()
    await settleChromaticEndState()

    const variantMark = getRow(VARIANT_DRAFT, 'Unreleased').querySelector<HTMLElement>(
      '.variant-mark',
    )!
    expect(variantMark.querySelector('svg')).toBeNull()
    expect(variantMark.dataset.testid).toBeUndefined()
  })
})

describe('DocumentGroupSet header action', () => {
  it('centres the action on the header, level with the set mark, without growing the header', async () => {
    const plain = await render(
      <TestWrapper schemaTypes={SCHEMA_TYPES}>
        <DocumentGroupSet
          name={SET_NAME}
          count={1}
          bundle={{type: 'perspective', perspective: activeASAPRelease}}
          selectionState="unchecked"
          onCheckedChange={NOOP}
        >
          {null}
        </DocumentGroupSet>
      </TestWrapper>,
    )
    await expect.element(page.getByTestId('variant-set-name')).toBeVisible()
    const plainHeight = document
      .querySelector('[data-variant-set] header')!
      .getBoundingClientRect().height
    await plain.unmount()

    await render(
      <TestWrapper schemaTypes={SCHEMA_TYPES}>
        <DocumentGroupSet
          name={SET_NAME}
          count={1}
          bundle={{type: 'perspective', perspective: activeASAPRelease}}
          selectionState="unchecked"
          onCheckedChange={NOOP}
          headerActions={
            // With a tooltip, as the real action has: Studio wraps the button for it
            <Button
              mode="ghost"
              text="Unschedule"
              data-testid="header-action"
              tooltipProps={{content: 'Unschedule the release'}}
            />
          }
        >
          {null}
        </DocumentGroupSet>
      </TestWrapper>,
    )
    const action = page.getByTestId('header-action')
    await expect.element(action).toBeVisible()
    const header = document.querySelector('[data-variant-set] header')!.getBoundingClientRect()
    const mark = page.getByTestId('variant-set-icon').element().getBoundingClientRect()
    const box = action.element().getBoundingClientRect()
    const centre = (rect: DOMRect) => rect.top + rect.height / 2
    expect(Math.abs(centre(box) - centre(mark))).toBeLessThanOrEqual(0.5)
    expect(Math.abs(centre(box) - centre(header))).toBeLessThanOrEqual(0.5)
    // Its box is the button's own height: nothing pushes the button off the centre inside it
    const actionBox = action.element().closest('.header-actions')!.getBoundingClientRect()
    expect(Math.abs(actionBox.height - box.height)).toBeLessThanOrEqual(0.5)
    // The action does not make the header taller than one without it
    expect(header.height).toBe(plainHeight)
    // It ends before the mark, with room between them
    expect(mark.left - box.right).toBeGreaterThanOrEqual(8)
  })
})
