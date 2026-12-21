import {type SanityDocument, type ValidationMarker} from '@sanity/types'
import {act, renderHook, waitFor} from '@testing-library/react'
import deepCompare from 'react-fast-compare'
import {
  type DocumentActionProps,
  type EditStateFor,
  type SystemVariant,
  usePerspective,
} from 'sanity'
import {afterEach, beforeAll, beforeEach, describe, expect, it, type Mock, vi} from 'vitest'

import {createTestProvider} from '../../../../../test/testUtils/TestProvider'
import {useDocumentOperation} from '../../../../core/hooks/useDocumentOperation'
import {useEditState} from '../../../../core/hooks/useEditState'
import {useSetImmediateValidation} from '../../../../core/hooks/useSetImmediateValidation'
import {useSyncState} from '../../../../core/hooks/useSyncState'
import {type TargetDocumentState} from '../../../../core/hooks/useTargetDocumentState'
import {useValidationStatus} from '../../../../core/hooks/useValidationStatus'
import {type VersionInfoDocumentStub} from '../../../../core/releases/store/types'
import {useDocumentPairPermissions} from '../../../../core/store/grants/documentPairPermissions'
import {useDocumentEditor} from '../../../hooks/useDocumentEditor'
import {documentEditorUsEnglishLocaleBundle} from '../../../i18n'
import {usePublishAction} from '../PublishAction'

vi.mock('../../../../core/hooks/useDocumentOperation', async (importOriginal) => ({
  ...(await importOriginal()),
  useDocumentOperation: vi.fn(),
}))

vi.mock('../../../../core/store/grants/documentPairPermissions', async (importOriginal) => ({
  ...(await importOriginal()),
  useDocumentPairPermissions: vi.fn(),
}))

vi.mock('../../../../core/hooks/useEditState', async (importOriginal) => ({
  ...(await importOriginal()),
  useEditState: vi.fn(),
}))

vi.mock('../../../../core/hooks/useSetImmediateValidation', async (importOriginal) => ({
  ...(await importOriginal()),
  useSetImmediateValidation: vi.fn(),
}))

vi.mock('../../../../core/hooks/useSyncState', async (importOriginal) => ({
  ...(await importOriginal()),
  useSyncState: vi.fn(),
}))

vi.mock('../../../../core/hooks/useValidationStatus', async (importOriginal) => ({
  ...(await importOriginal()),
  useValidationStatus: vi.fn(),
}))

vi.mock('sanity', async (importOriginal) => {
  const actual = await importOriginal<{usePerspective: typeof usePerspective}>()
  return {...actual, usePerspective: vi.fn(actual.usePerspective)}
})

vi.mock('../../../hooks/useDocumentEditor')

const telemetry = vi.hoisted(() => ({log: vi.fn()}))
vi.mock('@sanity/telemetry/react', () => ({useTelemetry: () => telemetry}))

const mockUseDocumentOperation = useDocumentOperation as Mock<typeof useDocumentOperation>
const mockUseDocumentPairPermissions = useDocumentPairPermissions as Mock<
  typeof useDocumentPairPermissions
>
const mockUseEditState = useEditState as Mock<typeof useEditState>
const mockUseSyncState = useSyncState as Mock<typeof useSyncState>
// oxlint-disable-next-line no-deprecated -- only the boolean overload is deprecated
const mockUseValidationStatus = vi.mocked(useValidationStatus)
const mockUseDocumentEditor = useDocumentEditor as Mock<typeof useDocumentEditor>
const mockUsePerspective = usePerspective as Mock<typeof usePerspective>

const ID = 'author-1'
const PUBLISHED: SanityDocument = doc(ID, 'published-1')
const PERMITTED = [{granted: true, reason: ''}, false] as unknown as ReturnType<
  typeof useDocumentPairPermissions
>
const REQUIRED_NAME: ValidationMarker = {
  level: 'error',
  message: 'Required',
  path: ['name'],
}

function doc(id: string, rev: string): SanityDocument {
  return {
    _id: id,
    _type: 'author',
    _rev: rev,
    _createdAt: '2024-01-01T00:00:00Z',
    _updatedAt: '2024-01-01T00:00:00Z',
  }
}

/**
 * The store state after one keystroke: a draft with a new revision, and (as `useDocumentVersions`
 * re-emits fresh stubs for every version whenever any of them changes) new sibling objects for
 * both the draft and the unchanged published document.
 */
function keystroke(rev: string) {
  const draft = doc(`drafts.${ID}`, `draft-${rev}`)
  const editState: EditStateFor = {
    id: ID,
    type: 'author',
    transactionSyncLock: {enabled: false},
    draft,
    published: PUBLISHED,
    version: null,
    liveEdit: false,
    liveEditSchemaType: false,
    ready: true,
    release: undefined,
    scopeId: undefined,
  }
  const targetDocumentState = {
    status: 'ready',
    targetDocument: undefined,
    scopeId: undefined,
    variant: undefined,
    siblings: {published: {...PUBLISHED}, draft: {...draft}, version: undefined},
  } as unknown as TargetDocumentState
  const props: DocumentActionProps = {
    ...editState,
    revision: draft._rev,
    initialValueResolved: true,
    // oxlint-disable-next-line no-deprecated -- still a required field of DocumentActionProps
    onComplete: () => undefined,
  }
  return {draft, editState, targetDocumentState, props}
}

const VARIANT: SystemVariant = {
  _id: '_.variants.alpha-audience',
  _type: 'system.variant',
  _createdAt: '2024-01-01T00:00:00Z',
  _updatedAt: '2024-01-01T00:00:00Z',
  _rev: 'rev-alpha-audience',
  conditions: [{_key: 'audience', name: 'audience', value: 'alpha'}],
  priority: 0,
}

function versionStub(id: string, rev: string, bundleId?: string): VersionInfoDocumentStub {
  return {
    _id: id,
    _type: 'author',
    _rev: rev,
    _createdAt: '2024-01-01T00:00:00Z',
    _updatedAt: '2024-01-01T00:00:00Z',
    _system: {
      bundleId,
      group: {_ref: ID, _weak: true},
      variants: [{_ref: VARIANT._id, _key: 'variant'}],
    },
  }
}

/**
 * The same keystroke on the drafts version of a variant, whose published version has revision
 * `publishedRevision` (none when the variant was never published).
 */
function variantKeystroke(rev: string, publishedRevision: string | undefined) {
  const state = keystroke(rev)
  const draft = versionStub(`versions.scope-draft.${ID}`, `draft-${rev}`, 'drafts')
  const targetDocumentState: TargetDocumentState = {
    status: 'ready',
    targetDocument: draft,
    scopeId: 'scope-draft',
    variant: VARIANT,
    siblings: {
      published: publishedRevision
        ? versionStub(`versions.scope-published.${ID}`, publishedRevision)
        : undefined,
      draft,
      version: undefined,
    },
  }
  return {...state, targetDocumentState}
}

function applyKeystroke(
  state: ReturnType<typeof keystroke>,
  {
    syncing = false,
    validation = [],
    isValidating = false,
  }: {syncing?: boolean; validation?: ValidationMarker[]; isValidating?: boolean} = {},
) {
  mockUseDocumentEditor.mockReturnValue({
    changesOpen: false,
    documentId: ID,
    documentType: 'author',
    value: state.draft,
    targetDocumentState: state.targetDocumentState,
  } as unknown as ReturnType<typeof useDocumentEditor>)
  mockUseEditState.mockReturnValue(state.editState)
  mockUseSyncState.mockReturnValue({isSyncing: syncing})
  mockUseValidationStatus.mockReturnValue({
    isValidating,
    validation,
    revision: state.draft._rev,
  })
}

let wrapper: React.ComponentType<{children: React.ReactNode}>
let operations: {publish: {disabled: false; execute: Mock}}

beforeAll(async () => {
  wrapper = await createTestProvider({resources: [documentEditorUsEnglishLocaleBundle]})
})

function documentPublishedEvents() {
  return telemetry.log.mock.calls.filter(([event]) => event.name === 'Document Published')
}

async function renderPublishAction(props: DocumentActionProps) {
  const rendered = renderHook(usePublishAction, {wrapper, initialProps: props})
  await waitFor(() => expect(rendered.result.current).not.toBeNull())
  return rendered
}

describe('usePublishAction', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    operations = {publish: {disabled: false, execute: vi.fn()}}
    mockUseDocumentOperation.mockReturnValue(
      operations as unknown as ReturnType<typeof useDocumentOperation>,
    )
    mockUseDocumentPairPermissions.mockReturnValue(PERMITTED)
  })

  it('keeps the description deep-equal across draft revisions', async () => {
    const first = keystroke('1')
    applyKeystroke(first)
    const {result, rerender} = await renderPublishAction(first.props)
    const before = result.current
    expect(before?.onHandle).toBeTypeOf('function')

    const second = keystroke('2')
    applyKeystroke(second)
    rerender(second.props)

    expect(result.current?.onHandle).toBe(before?.onHandle)
    expect(deepCompare(before, result.current)).toBe(true)
  })

  it('still changes the description when validation errors appear', async () => {
    const first = keystroke('1')
    applyKeystroke(first)
    const {result, rerender} = await renderPublishAction(first.props)
    const before = result.current
    expect(before?.disabled).toBe(false)

    const second = keystroke('2')
    applyKeystroke(second, {validation: [REQUIRED_NAME]})
    rerender(second.props)

    expect(result.current?.disabled).toBe(true)
    expect(deepCompare(before, result.current)).toBe(false)
  })

  it('reads the latest sync state when handled', async () => {
    const first = keystroke('1')
    applyKeystroke(first)
    const {result, rerender} = await renderPublishAction(first.props)
    const handle = result.current?.onHandle

    const second = keystroke('2')
    applyKeystroke(second, {syncing: true})
    rerender(second.props)
    act(() => handle?.())
    expect(operations.publish.execute).not.toHaveBeenCalled()

    const third = keystroke('3')
    applyKeystroke(third)
    rerender(third.props)
    expect(operations.publish.execute).toHaveBeenCalledTimes(1)
  })

  it('validates immediately, through the document listener it reads, while a publish waits', async () => {
    const state = keystroke('1')
    applyKeystroke(state, {isValidating: true})
    const {result} = await renderPublishAction(state.props)
    const immediate = () => vi.mocked(useSetImmediateValidation).mock.lastCall?.[3]
    expect(immediate()).toEqual({enabled: false, listener: 'document'})

    act(() => result.current?.onHandle?.())
    expect(operations.publish.execute).not.toHaveBeenCalled()
    expect(immediate()).toEqual({enabled: true, listener: 'document'})
  })

  describe('a variant that is published but not yet drafted', () => {
    const variantPublished = doc('versions.scope-nordic.author-1', 'variant-published-1')

    function variantProps(): DocumentActionProps {
      return {
        id: ID,
        type: 'author',
        transactionSyncLock: {enabled: false},
        draft: null,
        published: PUBLISHED,
        version: null,
        // Forced by the variant's version slot; the schema type is not live edit.
        liveEdit: true,
        liveEditSchemaType: false,
        ready: true,
        release: undefined,
        scopeId: undefined,
        revision: undefined,
        initialValueResolved: true,
        onComplete: () => undefined,
      } as unknown as DocumentActionProps
    }

    beforeEach(() => {
      mockUsePerspective.mockReturnValue({
        selectedPerspective: 'drafts',
        selectedPerspectiveName: undefined,
        selectedReleaseId: undefined,
        selectedVariantNames: ['nordic'],
      } as unknown as ReturnType<typeof usePerspective>)
      mockUseDocumentEditor.mockReturnValue({
        changesOpen: false,
        documentId: ID,
        documentType: 'author',
        value: variantPublished,
        targetDocumentState: {
          status: 'ready',
          targetDocument: variantPublished,
          scopeId: undefined,
          variant: 'nordic',
          siblings: {published: variantPublished, draft: undefined, version: undefined},
        },
      } as unknown as ReturnType<typeof useDocumentEditor>)
      mockUseEditState.mockReturnValue(null as unknown as ReturnType<typeof useEditState>)
      mockUseSyncState.mockReturnValue({isSyncing: false})
      mockUseValidationStatus.mockReturnValue({
        isValidating: false,
        validation: [],
        revision: variantPublished._rev,
      })
    })

    afterEach(() => {
      mockUsePerspective.mockReset()
    })

    it('shows Publish, disabled, instead of returning nothing', async () => {
      const {result} = await renderPublishAction(variantProps())

      expect(result.current?.label).toBe('Publish')
      expect(result.current?.disabled).toBe(true)
    })

    it('returns nothing when the variant has no published version either', async () => {
      mockUseDocumentEditor.mockReturnValue({
        changesOpen: false,
        documentId: ID,
        documentType: 'author',
        value: variantPublished,
        targetDocumentState: {
          status: 'ready',
          targetDocument: undefined,
          scopeId: undefined,
          variant: 'nordic',
          siblings: {published: undefined, draft: undefined, version: undefined},
        },
      } as unknown as ReturnType<typeof useDocumentEditor>)

      const {result} = renderHook(usePublishAction, {wrapper, initialProps: variantProps()})

      await waitFor(() => expect(result.current).toBeNull())
    })

    it('keeps Publish in the primary slot while a variant draft is being published', async () => {
      const variantDraft = doc('versions.scope-nordic.author-1', 'variant-draft-1')
      const withDraft = {...variantProps(), version: variantDraft} as DocumentActionProps
      mockUseDocumentEditor.mockReturnValue({
        changesOpen: false,
        documentId: ID,
        documentType: 'author',
        value: variantDraft,
        targetDocumentState: {
          status: 'ready',
          targetDocument: variantDraft,
          scopeId: 'scope-nordic',
          variant: 'nordic',
          siblings: {published: undefined, draft: undefined, version: variantDraft},
        },
      } as unknown as ReturnType<typeof useDocumentEditor>)
      mockUseEditState.mockReturnValue({version: variantDraft} as unknown as ReturnType<
        typeof useEditState
      >)
      mockUseValidationStatus.mockReturnValue({
        isValidating: false,
        validation: [],
        revision: variantDraft._rev,
      })

      const {result, rerender} = await renderPublishAction(withDraft)
      expect(result.current?.label).toBe('Publish')
      expect(result.current?.disabled).toBe(false)

      act(() => result.current?.onHandle?.())
      expect(operations.publish.execute).toHaveBeenCalled()
      expect(result.current?.label).toBe('Publishing…')

      // The draft is gone and the published copy has not been observed yet
      const draftGone = {...variantProps(), version: null} as DocumentActionProps
      mockUseDocumentEditor.mockReturnValue({
        changesOpen: false,
        documentId: ID,
        documentType: 'author',
        value: variantDraft,
        targetDocumentState: {
          status: 'ready',
          targetDocument: undefined,
          scopeId: undefined,
          variant: 'nordic',
          siblings: {published: undefined, draft: undefined, version: undefined},
        },
      } as unknown as ReturnType<typeof useDocumentEditor>)
      rerender(draftGone)
      expect(result.current).not.toBeNull()
      expect(result.current?.label).toBe('Publishing…')
      expect(result.current?.disabled).toBe(true)

      // The published copy arrives
      mockUseDocumentEditor.mockReturnValue({
        changesOpen: false,
        documentId: ID,
        documentType: 'author',
        value: variantPublished,
        targetDocumentState: {
          status: 'ready',
          targetDocument: variantPublished,
          scopeId: undefined,
          variant: 'nordic',
          siblings: {published: variantPublished, draft: undefined, version: undefined},
        },
      } as unknown as ReturnType<typeof useDocumentEditor>)
      rerender(draftGone)
      expect(result.current).not.toBeNull()
      expect(result.current?.disabled).toBe(true)
    })
  })

  describe('variant documents', () => {
    it.each([
      ['replaces an earlier published version', 'published-variant-1', true],
      ['publishes the variant for the first time', undefined, false],
    ] as const)(
      'reports a variant publish when it %s',
      async (_, publishedRevision, previouslyPublished) => {
        const state = variantKeystroke('1', publishedRevision)
        applyKeystroke(state)
        const {result} = await renderPublishAction(state.props)

        act(() => result.current?.onHandle?.())

        expect(operations.publish.execute).toHaveBeenCalledWith({
          publishedRevisionId: publishedRevision,
        })
        expect(documentPublishedEvents()).toEqual([
          [
            expect.objectContaining({name: 'Document Published'}),
            expect.objectContaining({previouslyPublished, isVariant: true}),
          ],
        ])
      },
    )

    it('reports a publish outside a variant as not in a variant', async () => {
      const state = keystroke('1')
      applyKeystroke(state)
      const {result} = await renderPublishAction(state.props)

      act(() => result.current?.onHandle?.())

      expect(operations.publish.execute).toHaveBeenCalledTimes(1)
      expect(documentPublishedEvents()).toEqual([
        [
          expect.objectContaining({name: 'Document Published'}),
          {publishedImmediately: false, previouslyPublished: true, isVariant: false},
        ],
      ])
    })
  })
})
