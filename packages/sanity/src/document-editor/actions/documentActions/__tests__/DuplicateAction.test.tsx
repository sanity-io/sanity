import {type ObjectSchemaType, type SanityDocument} from '@sanity/types'
import {act, renderHook} from '@testing-library/react'
import {type DocumentActionProps} from 'sanity'
import {route, RouterProvider, type RouterState} from 'sanity/router'
import {beforeAll, beforeEach, describe, expect, it, type Mock, vi} from 'vitest'

import {createTestProvider} from '../../../../../test/testUtils/TestProvider'
import {useDocumentOperation} from '../../../../core/hooks/useDocumentOperation'
import {type TargetDocumentState} from '../../../../core/hooks/useTargetDocumentState'
import {perspectiveContextValueMock} from '../../../../core/perspective/__mocks__/usePerspective.mock'
import {usePerspective} from '../../../../core/perspective/usePerspective'
import {
  type OperationOutcome,
  type OperationsAPI,
} from '../../../../core/store/document/document-pair/operations/types'
import {useDocumentPairPermissions} from '../../../../core/store/grants/documentPairPermissions'
import {promiseWithResolvers} from '../../../../core/util/promiseWithResolvers'
import {type SystemVariant} from '../../../../core/variants/types'
import {useDocumentEditor} from '../../../hooks/useDocumentEditor'
import {documentEditorUsEnglishLocaleBundle} from '../../../i18n'
import {useDuplicateAction} from '../DuplicateAction'

vi.mock('../../../../core/perspective/usePerspective', () => ({
  usePerspective: vi.fn(),
}))

vi.mock('../../../../core/hooks/useDocumentOperation', () => ({
  useDocumentOperation: vi.fn(),
}))

vi.mock('../../../../core/store/grants/documentPairPermissions', () => ({
  useDocumentPairPermissions: vi.fn(),
}))

vi.mock('../../../hooks/useDocumentEditor', () => ({
  useDocumentEditor: vi.fn(),
}))

const mockUsePerspective = usePerspective as Mock<typeof usePerspective>
const mockUseDocumentOperation = useDocumentOperation as Mock<typeof useDocumentOperation>
const mockUseDocumentPairPermissions = useDocumentPairPermissions as Mock<
  typeof useDocumentPairPermissions
>
const mockUseDocumentEditor = useDocumentEditor as Mock<typeof useDocumentEditor>

const ID = 'author-1'
const PUBLISHED_DOC: SanityDocument = {
  _id: ID,
  _type: 'author',
  _rev: 'rev-1',
  _createdAt: '2024-01-01T00:00:00Z',
  _updatedAt: '2024-01-01T00:00:00Z',
}

const VARIANT: SystemVariant = {
  _id: '_.variants.french',
  _type: 'system.variant',
  _rev: 'var-rev-1',
  _createdAt: '2024-01-01T00:00:00Z',
  _updatedAt: '2024-01-01T00:00:00Z',
  conditions: [{_key: 'locale', name: 'locale', value: 'fr'}],
  priority: 0,
}

const BASE_TARGET_STATE: TargetDocumentState = {
  status: 'ready',
  targetDocument: undefined,
  scopeId: undefined,
  variant: undefined,
  siblings: {
    published: undefined,
    draft: undefined,
    version: undefined,
  },
}

const VARIANT_TARGET_STATE: TargetDocumentState = {
  status: 'ready',
  targetDocument: {
    _id: `versions.varscope.${ID}`,
    _type: 'author',
    _rev: 'rev-1',
    _createdAt: '2024-01-01T00:00:00Z',
    _updatedAt: '2024-01-01T00:00:00Z',
    _system: {
      variants: [{_ref: VARIANT._id, _key: 'k-1'}],
      group: {_ref: ID, _weak: true},
      scopeId: 'varscope',
    },
  },
  scopeId: 'varscope',
  variant: VARIANT,
  siblings: {
    published: undefined,
    draft: undefined,
    version: undefined,
  },
}

const PROPS: DocumentActionProps = {
  id: ID,
  type: 'author',
  transactionSyncLock: {enabled: false},
  draft: null,
  published: PUBLISHED_DOC,
  version: null,
  liveEdit: false,
  liveEditSchemaType: false,
  ready: true,
  release: undefined,
  scopeId: undefined,
  revision: PUBLISHED_DOC._rev,
  initialValueResolved: true,
  // oxlint-disable-next-line no-deprecated -- required field of DocumentActionProps
  onComplete: () => undefined,
}

const testRouter = route.create('/test', [route.intents('/intent')])

let baseWrapper: React.ComponentType<{children: React.ReactNode}>
let draftsDisabledWrapper: React.ComponentType<{children: React.ReactNode}>

beforeAll(async () => {
  baseWrapper = await createTestProvider({resources: [documentEditorUsEnglishLocaleBundle]})
  draftsDisabledWrapper = await createTestProvider({
    resources: [documentEditorUsEnglishLocaleBundle],
    config: {
      name: 'no-drafts',
      projectId: 'test',
      dataset: 'test',
      document: {drafts: {enabled: false}},
    },
  })
})

function createWrapper(
  TestBase: React.ComponentType<{children: React.ReactNode}>,
  routerState: RouterState,
  onNavigate: Mock,
) {
  return function Wrapper({children}: {children: React.ReactNode}) {
    return (
      <TestBase>
        <RouterProvider onNavigate={onNavigate} router={testRouter} state={routerState}>
          {children}
        </RouterProvider>
      </TestBase>
    )
  }
}

describe('useDuplicateAction', () => {
  let executeMock: Mock
  let onNavigate: Mock

  beforeEach(() => {
    vi.clearAllMocks()
    executeMock = vi.fn().mockResolvedValue({type: 'success'} satisfies OperationOutcome)
    onNavigate = vi.fn()

    const noopOp = {disabled: false as const, execute: vi.fn(), executeAsync: vi.fn()}
    const operations: OperationsAPI = {
      commit: noopOp,
      delete: noopOp,
      del: noopOp,
      publish: noopOp,
      patch: noopOp,
      discardChanges: noopOp,
      unpublish: noopOp,
      duplicate: {disabled: false, execute: vi.fn(), executeAsync: executeMock},
      restore: noopOp,
    }
    mockUseDocumentOperation.mockReturnValue(operations)

    mockUseDocumentPairPermissions.mockReturnValue([{granted: true, reason: ''}, false])

    mockUseDocumentEditor.mockReturnValue({
      targetDocumentState: BASE_TARGET_STATE,
      schemaType: {name: 'author', liveEdit: false} as ObjectSchemaType,
    } as ReturnType<typeof useDocumentEditor>)

    mockUsePerspective.mockReturnValue({
      ...perspectiveContextValueMock,
      selectedPerspectiveName: 'published',
      selectedPerspective: 'published',
      perspectiveStack: ['published'],
    })
  })

  it('opens the duplicate in drafts perspective when duplicating a non-liveEdit base document in published perspective', async () => {
    const wrapper = createWrapper(
      baseWrapper,
      {
        _searchParams: [
          ['perspective', 'published'],
          ['displayInlineChanges', 'true'],
        ],
      },
      onNavigate,
    )

    const {result} = renderHook(() => useDuplicateAction(PROPS), {wrapper})

    await act(async () => {
      await result.current?.onHandle?.()
    })

    expect(executeMock).toHaveBeenCalledTimes(1)
    const dupeId = executeMock.mock.calls[0][0] as string
    expect(onNavigate).toHaveBeenCalledWith({
      path: `/test/intent/edit/id=${dupeId};type=author/?displayInlineChanges=true`,
    })
  })

  it('keeps published perspective when duplicating a liveEdit document', async () => {
    mockUseDocumentEditor.mockReturnValue({
      targetDocumentState: BASE_TARGET_STATE,
      schemaType: {name: 'author', liveEdit: true} as ObjectSchemaType,
    } as ReturnType<typeof useDocumentEditor>)

    const wrapper = createWrapper(
      baseWrapper,
      {_searchParams: [['perspective', 'published']]},
      onNavigate,
    )

    const {result} = renderHook(
      () => useDuplicateAction({...PROPS, liveEdit: true, liveEditSchemaType: true}),
      {wrapper},
    )

    await act(async () => {
      await result.current?.onHandle?.()
    })

    const dupeId = executeMock.mock.calls[0][0] as string
    expect(onNavigate).toHaveBeenCalledWith({
      path: `/test/intent/edit/id=${dupeId};type=author/?perspective=published`,
      replace: undefined,
    })
  })

  it('keeps published perspective when duplicating a published variant document', async () => {
    mockUseDocumentEditor.mockReturnValue({
      targetDocumentState: VARIANT_TARGET_STATE,
      schemaType: {name: 'author', liveEdit: false} as ObjectSchemaType,
    } as ReturnType<typeof useDocumentEditor>)

    const wrapper = createWrapper(
      baseWrapper,
      {
        _searchParams: [
          ['perspective', 'published'],
          ['variant', 'variant:french'],
        ],
      },
      onNavigate,
    )

    const {result} = renderHook(() => useDuplicateAction(PROPS), {wrapper})

    await act(async () => {
      await result.current?.onHandle?.()
    })

    const dupeId = executeMock.mock.calls[0][0] as string
    expect(onNavigate).toHaveBeenCalledWith({
      path: `/test/intent/edit/id=${dupeId};type=author/?perspective=published&variant=variant%3Afrench`,
      replace: undefined,
    })
  })

  it('keeps the current release perspective when duplicating in a release', async () => {
    mockUsePerspective.mockReturnValue({
      ...perspectiveContextValueMock,
      selectedPerspectiveName: 'rSummer',
      selectedPerspective: 'rSummer',
      selectedReleaseId: 'rSummer',
      perspectiveStack: ['rSummer', 'drafts'],
    })

    const wrapper = createWrapper(
      baseWrapper,
      {_searchParams: [['perspective', 'rSummer']]},
      onNavigate,
    )

    const {result} = renderHook(() => useDuplicateAction(PROPS), {wrapper})

    await act(async () => {
      await result.current?.onHandle?.()
    })

    const dupeId = executeMock.mock.calls[0][0] as string
    expect(onNavigate).toHaveBeenCalledWith({
      path: `/test/intent/edit/id=${dupeId};type=author/?perspective=rSummer`,
      replace: undefined,
    })
  })

  it('keeps published perspective when draft model is disabled', async () => {
    const wrapper = createWrapper(
      draftsDisabledWrapper,
      {_searchParams: [['perspective', 'published']]},
      onNavigate,
    )

    const {result} = renderHook(() => useDuplicateAction(PROPS), {wrapper})

    await act(async () => {
      await result.current?.onHandle?.()
    })

    const dupeId = executeMock.mock.calls[0][0] as string
    expect(onNavigate).toHaveBeenCalledWith({
      path: `/test/intent/edit/id=${dupeId};type=author/?perspective=published`,
      replace: undefined,
    })
  })

  it.each<OperationOutcome>([
    {type: 'error', error: new Error('The request failed')},
    {type: 'cancelled'},
  ])('stays on the document, ready to be used again, when it ends as $type', async (outcome) => {
    const {promise, resolve} = promiseWithResolvers<OperationOutcome>()
    executeMock.mockReturnValue(promise)
    const wrapper = createWrapper(baseWrapper, {}, onNavigate)
    const {result} = renderHook(() => useDuplicateAction(PROPS), {wrapper})

    act(() => {
      result.current?.onHandle?.()
    })
    expect(result.current).toMatchObject({label: 'Duplicating…', disabled: true})

    await act(async () => resolve(outcome))
    expect(result.current).toMatchObject({label: 'Duplicate', disabled: false})
    expect(onNavigate).not.toHaveBeenCalled()
  })
})
