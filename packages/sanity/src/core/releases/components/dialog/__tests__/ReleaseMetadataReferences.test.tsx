import {type ReleaseDocument} from '@sanity/client'
import {defineField, defineType} from '@sanity/types'
import {render, screen, waitFor} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {of} from 'rxjs'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {createMockSanityClientAsClient} from '../../../../../../test/mocks/mockSanityClient'
import {createTestProvider} from '../../../../../../test/testUtils/TestProvider'
import {PerspectiveProvider} from '../../../../perspective/PerspectiveProvider'
import {activeASAPRelease, activeUndecidedRelease} from '../../../__fixtures__/release.fixture'
import {useDocumentVersions} from '../../../hooks/useDocumentVersions'
import {
  mockUseActiveReleases,
  useActiveReleasesMockReturn,
} from '../../../store/__tests__/__mocks/useActiveReleases.mock'
import {mockUseReleaseOperations} from '../../../store/__tests__/__mocks/useReleaseOperations.mock'
import {
  mockUseReleasePermissions,
  useReleasesPermissionsMockReturnTrue,
} from '../../../store/__tests__/__mocks/useReleasePermissions.mock'
import {createReleaseOperationsStore} from '../../../store/createReleaseOperationStore'
import {CreateReleaseDialog} from '../CreateReleaseDialog'
import {EditReleaseDialog} from '../EditReleaseDialog'

const getReferenceInfo = vi.hoisted(() => vi.fn())

vi.mock('../../../../form/studio/inputs/client-adapters/reference', () => ({getReferenceInfo}))
vi.mock('../../../hooks/useDocumentVersions', async (importOriginal) => ({
  ...(await importOriginal()),
  useDocumentVersions: vi.fn(),
}))
vi.mock('../../../store/useActiveReleases', () => ({useActiveReleases: vi.fn()}))
vi.mock('../../../store/useReleaseOperations', () => ({useReleaseOperations: vi.fn()}))
vi.mock('../../../store/useReleasePermissions', () => ({useReleasePermissions: vi.fn()}))
vi.mock('../../../hooks/useGuardWithReleaseLimitUpsell', () => ({
  useGuardWithReleaseLimitUpsell: vi.fn(() => ({releasePromise: Promise.resolve(true)})),
}))

interface FetchOptions {
  tag?: string
  perspective?: string[]
}

const dataset = [
  {_id: 'published-1', _type: 'product', _rev: 'r1', name: 'Published lamp'},
  {_id: 'drafts.draft-1', _type: 'product', _rev: 'r2', name: 'Draft lamp'},
  {_id: 'versions.rASAP.own-1', _type: 'product', _rev: 'r3', name: 'Lamp in this release'},
  {_id: 'versions.rUndecided.other-1', _type: 'product', _rev: 'r4', name: 'Lamp in another'},
]

function publishedId(id: string) {
  return id.split('.').at(-1) ?? id
}

function bundle(id: string) {
  const [prefix, name] = id.split('.')
  return prefix === 'versions' ? name : prefix === 'drafts' ? 'drafts' : 'published'
}

function createDatasetClient() {
  const client = createMockSanityClientAsClient()
  client.observable.fetch = ((
    query: string,
    params: {__query?: string},
    options?: FetchOptions,
  ) => {
    const visible = dataset.filter((doc) => options?.perspective?.includes(bundle(doc._id)))
    if (options?.tag === 'search.reference') {
      const term = (params.__query ?? '').replace('*', '').toLowerCase()
      return of(
        visible
          .filter((doc) => doc.name.toLowerCase().includes(term))
          .map((doc) => ({_id: publishedId(doc._id), _type: doc._type, _originalId: doc._id})),
      )
    }
    // Previews batch their lookups in one query, with a list of documents for each `_id in [...]`.
    const lookups = [...query.matchAll(/_id in (\[[^\]]*\])/g)]
    return of(
      lookups.map(([, ids]) =>
        (JSON.parse(ids) as string[]).flatMap((id) => {
          const found =
            dataset.find((doc) => doc._id === id) ??
            visible.find((doc) => publishedId(doc._id) === publishedId(id))
          return found ? [{...found, _id: id}] : []
        }),
      ),
    )
  }) as typeof client.observable.fetch
  return client
}

const productType = defineType({
  name: 'product',
  type: 'document',
  fields: [defineField({name: 'name', type: 'string'})],
})

const productField = defineField({
  name: 'product',
  title: 'Product',
  type: 'reference',
  to: [{type: 'product'}],
})

const releases = {
  create: vi.fn((_options: {metadata: Record<string, unknown>}) => Promise.resolve()),
  edit: vi.fn((_options: {patch: {set: {metadata: Record<string, unknown>}}}) => Promise.resolve()),
}

async function renderDialog(ui: React.JSX.Element) {
  const wrapper = await createTestProvider({
    client: createDatasetClient(),
    config: {
      name: 'default',
      projectId: 'test',
      dataset: 'test',
      schema: {name: 'default', types: [productType]},
      beta: {variants: {enabled: true}},
      releases: {metadata: {fields: [productField]}},
    },
  })
  render(ui, {wrapper})
  await screen.findByText('Product')
}

function releasePointingAt(ref: Record<string, unknown> | undefined): ReleaseDocument {
  const metadata = {...activeASAPRelease.metadata, ...(ref ? {product: ref} : {})}
  return {...activeASAPRelease, metadata}
}

function referenceInfo(overrides: Record<string, unknown> = {}) {
  return of({
    id: 'published-1',
    type: 'product',
    isPublished: true,
    availability: {available: true, reason: 'READABLE'},
    preview: {snapshot: {title: 'Published lamp'}, original: {title: 'Published lamp'}},
    ...overrides,
  })
}

function mockVersions(data: string[]) {
  vi.mocked(useDocumentVersions).mockReturnValue({data, versions: [], loading: false})
}

async function saveRelease() {
  const save = screen.getByTestId('save-release-details-button')
  await waitFor(() => expect(save).toBeEnabled())
  await userEvent.click(save)
  await waitFor(() => expect(releases.edit).toHaveBeenCalledTimes(1))
  return releases.edit.mock.calls[0][0].patch.set.metadata
}

describe('a release that points at a document', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUseActiveReleases.mockReturnValue({
      ...useActiveReleasesMockReturn,
      data: [activeASAPRelease, activeUndecidedRelease],
    })
    mockUseReleasePermissions.mockReturnValue(useReleasesPermissionsMockReturnTrue)
    const client = {releases, config: () => ({dataset: 'test'})}
    const store = createReleaseOperationsStore({
      client: client as never,
      onReleaseLimitReached: vi.fn(),
    })
    mockUseReleaseOperations.mockReturnValue(store)
    getReferenceInfo.mockImplementation(() => referenceInfo())
    mockVersions(['published-1'])
  })

  it.each([
    {name: 'a published document', term: 'Published lamp', id: 'published-1'},
    {name: 'a document that is only a draft', term: 'Draft lamp', id: 'draft-1'},
    {name: 'a document only in this release', term: 'Lamp in this release', id: 'own-1'},
    {name: 'a document only in another release', term: 'Lamp in another', id: 'other-1'},
  ])('can point at $name, stored by published id and weak', async ({term, id}) => {
    await renderDialog(
      <EditReleaseDialog release={releasePointingAt(undefined)} onClose={vi.fn()} />,
    )

    await userEvent.type(await screen.findByTestId('autocomplete'), term)
    await userEvent.click(await screen.findByText(term))

    expect((await saveRelease()).product).toEqual({_type: 'reference', _ref: id, _weak: true})
  })

  it('can point at an unpublished document from the create dialog', async () => {
    await renderDialog(<CreateReleaseDialog onCancel={vi.fn()} onSubmit={vi.fn()} />)

    await userEvent.type(await screen.findByTestId('autocomplete'), 'Lamp in another')
    await userEvent.click(await screen.findByText('Lamp in another'))
    const submit = screen.getByTestId('submit-release-button')
    await waitFor(() => expect(submit).toBeEnabled())
    await userEvent.click(submit)

    await waitFor(() => expect(releases.create).toHaveBeenCalledTimes(1))
    expect(releases.create.mock.calls[0][0].metadata.product).toEqual({
      _type: 'reference',
      _ref: 'other-1',
      _weak: true,
    })
  })

  it('makes a strong reference weak when only the title is edited', async () => {
    await renderDialog(
      <EditReleaseDialog
        release={releasePointingAt({_type: 'reference', _ref: 'published-1'})}
        onClose={vi.fn()}
      />,
    )

    await userEvent.type(screen.getByTestId('release-form-title'), '!')

    expect(await saveRelease()).toMatchObject({
      title: 'active asap Release!',
      product: {_type: 'reference', _ref: 'published-1', _weak: true},
    })
  })

  it('still opens, edits and saves after the document is deleted, and keeps the reference', async () => {
    getReferenceInfo.mockImplementation(() =>
      referenceInfo({
        type: undefined,
        isPublished: null,
        availability: {available: false, reason: 'NOT_FOUND'},
        preview: {snapshot: null, original: null},
      }),
    )
    const product = {_type: 'reference', _ref: 'deleted-1', _weak: true}
    await renderDialog(<EditReleaseDialog release={releasePointingAt(product)} onClose={vi.fn()} />)

    await userEvent.type(screen.getByTestId('release-form-title'), '!')

    expect(await saveRelease()).toMatchObject({title: 'active asap Release!', product})
  })

  it('shows the document as it is in this release first and in other releases last', async () => {
    await renderDialog(
      <EditReleaseDialog
        release={releasePointingAt({_type: 'reference', _ref: 'published-1', _weak: true})}
        onClose={vi.fn()}
      />,
    )

    await waitFor(() => expect(getReferenceInfo).toHaveBeenCalled())
    expect(getReferenceInfo.mock.calls.at(-1)?.[3]).toEqual([
      'rASAP',
      'drafts',
      'published',
      'rUndecided',
    ])
    expect(await screen.findByRole('link', {name: /Published lamp/})).toHaveAttribute(
      'href',
      expect.stringContaining('perspective=rASAP'),
    )
  })

  it.each([
    {name: 'only in another release', versions: ['versions.rUndecided.lamp'], opens: 'rUndecided'},
    {
      name: 'in this and another release',
      versions: ['versions.rUndecided.lamp', 'versions.rASAP.lamp'],
      opens: 'rASAP',
    },
    {
      name: 'a draft and in another release',
      versions: ['drafts.lamp', 'versions.rUndecided.lamp'],
      opens: 'rASAP',
    },
  ])('opens a document that is $name in $opens', async ({versions, opens}) => {
    mockVersions(versions)
    getReferenceInfo.mockImplementation(() => referenceInfo({id: 'lamp'}))
    await renderDialog(
      <EditReleaseDialog
        release={releasePointingAt({_type: 'reference', _ref: 'lamp', _weak: true})}
        onClose={vi.fn()}
      />,
    )

    expect(await screen.findByRole('link')).toHaveAttribute(
      'href',
      expect.stringContaining(`perspective=${opens}`),
    )
  })

  it('looks the document up in the selected variant', async () => {
    await renderDialog(
      <PerspectiveProvider selectedPerspectiveName={undefined} selectedVariantName="summer">
        <EditReleaseDialog
          release={releasePointingAt({_type: 'reference', _ref: 'published-1', _weak: true})}
          onClose={vi.fn()}
        />
      </PerspectiveProvider>,
    )

    await waitFor(() => expect(getReferenceInfo).toHaveBeenCalled())
    expect(getReferenceInfo.mock.calls.at(-1)?.[4]).toBe('summer')
  })

  it('stays within the number of perspectives Content Lake allows', async () => {
    const many = Array.from({length: 250}, (_, index) => ({
      ...activeUndecidedRelease,
      _id: `_.releases.r${index}`,
    }))
    mockUseActiveReleases.mockReturnValue({
      ...useActiveReleasesMockReturn,
      data: [activeASAPRelease, ...many],
    })
    await renderDialog(
      <EditReleaseDialog
        release={releasePointingAt({_type: 'reference', _ref: 'published-1', _weak: true})}
        onClose={vi.fn()}
      />,
    )

    await waitFor(() => expect(getReferenceInfo).toHaveBeenCalled())
    expect(getReferenceInfo.mock.calls.at(-1)?.[3]).toHaveLength(200)
  })
})
