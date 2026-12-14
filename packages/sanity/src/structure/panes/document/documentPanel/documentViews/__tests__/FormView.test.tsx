import {render, type RenderResult, screen} from '@testing-library/react'
import {Subject} from 'rxjs'
import {test as baseTest, describe, expect, type Mock, type MockedFunction, vi} from 'vitest'

import {createTestProvider} from '../../../../../../../test/testUtils/TestProvider'
import {type PatchChannel, type PatchMsg} from '../../../../../../core/form/patch/PatchChannel'
import {createObservableBufferedDocument} from '../../../../../../core/store/document/buffered-doc/createObservableBufferedDocument'
import {type DocumentMutationEvent} from '../../../../../../core/store/document/buffered-doc/types'
import {type DocumentVersionEvent} from '../../../../../../core/store/document/document-pair/checkoutPair'
import {type ListenerEvent} from '../../../../../../core/store/document/getPairListener'
import {type DocumentVariantType} from '../../../../../../core/util/getDocumentVariantType'
import {focusFirstDescendant} from '../../../../../../ui-kit'
import {useDocumentPane} from '../../../useDocumentPane'
import {useDocumentTitle} from '../../../useDocumentTitle'
import {FormView} from '../FormView'

let documentEvents = new Subject<DocumentVersionEvent>()
let receivedPatchMessages: PatchMsg[] = []

// Referentially stable, like the real store: FormView subscribes once per document pair.
const mockDocumentStore = {
  pair: {documentEvents: () => documentEvents},
}

vi.mock('../../../../../../ui-kit/utils/focus', async (importOriginal) => {
  const ui = (await importOriginal()) as Record<string, unknown>
  return {
    ...ui,
    focusFirstDescendant: vi.fn(),
  }
})

vi.mock('sanity', async (importOriginal) => {
  const sanity = (await importOriginal()) as Record<string, unknown>
  return {
    ...sanity,
    useDocumentPresence: vi.fn(() => []),
  }
})

vi.mock('../../../../../../core/store/datastores', async (importOriginal) => ({
  ...(await importOriginal()),
  useDocumentStore: () => mockDocumentStore,
}))

vi.mock('../../../../../../core/form/patch/PatchChannel', async (importOriginal) => {
  const actual = await importOriginal<{createPatchChannel: () => PatchChannel}>()
  return {
    ...actual,
    createPatchChannel: () => {
      const channel = actual.createPatchChannel()
      channel.subscribe((message) => receivedPatchMessages.push(message))
      return channel
    },
  }
})

vi.mock('../../../../../../core/hooks/useConditionalToast', async (importOriginal) => ({
  ...(await importOriginal()),
  useConditionalToast: vi.fn(),
}))

vi.mock('../../../useDocumentPane', () => ({
  useDocumentPane: vi.fn(),
}))

vi.mock('../../../useDocumentTitle', () => ({
  useDocumentTitle: vi.fn(() => ({title: 'Test Title'})),
}))

const mockUseDocumentPane = useDocumentPane as MockedFunction<typeof useDocumentPane>
const mockUseDocumentTitle = useDocumentTitle as MockedFunction<typeof useDocumentTitle>
const mockFocusFirstDescendant = focusFirstDescendant as Mock<typeof focusFirstDescendant>

type DocumentPaneValue = ReturnType<typeof useDocumentPane>

function buildDocumentPaneValue(overrides: Partial<DocumentPaneValue> = {}): DocumentPaneValue {
  return {
    collapsedFieldSets: undefined,
    collapsedPaths: undefined,
    displayed: {_id: 'test-id', _type: 'testType'},
    editState: {
      id: 'test-id',
      type: 'testType',
      transactionSyncLock: {enabled: false},
      liveEdit: false,
      ready: true,
      draft: null,
      published: null,
      version: undefined,
    },
    documentId: 'test-id',
    documentType: 'testType',
    fieldActions: [],
    onChange: vi.fn(),
    validation: [],
    ready: true,
    formState: null,
    onFocus: vi.fn(),
    connectionState: 'connected',
    onBlur: vi.fn(),
    onSetCollapsedPath: vi.fn(),
    onPathOpen: vi.fn(),
    onSetCollapsedFieldSet: vi.fn(),
    onSetActiveFieldGroup: vi.fn(),
    openPath: [],
    inspectOpen: false,
    compareValue: null,
    hasUpstreamVersion: false,
    focusPath: [],
    targetDocumentState: {
      status: 'ready',
      targetDocument: undefined,
      scopeId: undefined,
      variant: undefined,
      siblings: {published: undefined, draft: undefined, version: undefined},
    },
    ...overrides,
  } as unknown as DocumentPaneValue
}

interface FormViewFixtures {
  /**
   * The mocked `focusFirstDescendant` from the kit. Call history is
   * cleared before each test and again on teardown.
   */
  focusFirstDescendantSpy: Mock<typeof focusFirstDescendant>
  /**
   * Configures the mocked `useDocumentPane` to return a document pane value
   * with the provided overrides applied to a sensible default. A baseline
   * value is applied before every test, and the mock is fully reset on
   * teardown.
   */
  setDocumentPane: (overrides?: Partial<DocumentPaneValue>) => void
  /**
   * Renders the `FormView` under test (with `hidden` set to bypass
   * `FormBuilder` — the auto-focus effect does not depend on this prop).
   * Returns the testing-library result with a no-argument `rerender` helper
   * for repeating the same render with updated mock state. The rendered tree
   * is unmounted on teardown.
   */
  renderFormView: () => RenderResult & {rerender: () => void}
  /**
   * Emits an event on the document store's `documentEvents` stream, which carries the events of
   * every document in the pair FormView subscribes to. A fresh stream is used for each test.
   */
  emitDocumentEvent: (event: DocumentVersionEvent) => void
  /**
   * The messages FormView publishes to the form on its patch channel, recorded from the moment
   * the channel is created. Emptied before each test.
   */
  patchMessages: PatchMsg[]
}

const test = baseTest.extend<FormViewFixtures>({
  // oxlint-disable-next-line no-empty-pattern
  focusFirstDescendantSpy: async ({}, consume) => {
    mockFocusFirstDescendant.mockClear()
    await consume(mockFocusFirstDescendant)
    mockFocusFirstDescendant.mockClear()
  },
  // oxlint-disable-next-line no-empty-pattern
  setDocumentPane: async ({}, consume) => {
    const setDocumentPane = (overrides: Partial<DocumentPaneValue> = {}) => {
      mockUseDocumentPane.mockReturnValue(buildDocumentPaneValue(overrides))
    }
    // Apply a baseline value so tests that render without explicitly
    // configuring the document pane don't crash on undefined return values.
    setDocumentPane()
    await consume(setDocumentPane)
    mockUseDocumentPane.mockReset()
  },
  // oxlint-disable-next-line no-empty-pattern
  renderFormView: async ({}, consume) => {
    mockUseDocumentTitle.mockReturnValue({title: 'Test Title'})
    const wrapper = await createTestProvider()
    const formViewElement = <FormView hidden margins={[0, 0, 0, 0]} />
    let rendered: RenderResult | undefined

    const renderFormView = () => {
      const result = render(formViewElement, {wrapper})
      rendered = result
      // Capture the original `rerender` so the wrapper below doesn't recurse
      // into itself when invoked.
      const originalRerender = result.rerender
      return Object.assign(result, {
        rerender: () => originalRerender(formViewElement),
      })
    }

    await consume(renderFormView)

    rendered?.unmount()
    mockUseDocumentTitle.mockReset()
  },
  // oxlint-disable-next-line no-empty-pattern
  emitDocumentEvent: async ({}, consume) => {
    documentEvents = new Subject<DocumentVersionEvent>()
    await consume((event) => documentEvents.next(event))
    documentEvents.complete()
  },
  // oxlint-disable-next-line no-empty-pattern
  patchMessages: async ({}, consume) => {
    receivedPatchMessages = []
    await consume(receivedPatchMessages)
  },
})

describe('FormView', () => {
  describe('auto-focus behavior', () => {
    test('auto-focuses the first descendant when no path is focused on mount', ({
      focusFirstDescendantSpy,
      setDocumentPane,
      renderFormView,
    }) => {
      setDocumentPane({focusPath: []})
      renderFormView()

      expect(focusFirstDescendantSpy).toHaveBeenCalledTimes(1)
    })

    test('does not auto-focus when a path is already focused on mount (deep-link)', ({
      focusFirstDescendantSpy,
      setDocumentPane,
      renderFormView,
    }) => {
      setDocumentPane({
        focusPath: ['title'],
        formState: {focusPath: ['title']} as DocumentPaneValue['formState'],
      })
      renderFormView()

      expect(focusFirstDescendantSpy).not.toHaveBeenCalled()
    })

    test('does not auto-focus after a deep-linked path is blurred', ({
      focusFirstDescendantSpy,
      setDocumentPane,
      renderFormView,
    }) => {
      // Initial render: deep-link focuses a path.
      setDocumentPane({
        focusPath: ['title'],
        formState: {focusPath: ['title']} as DocumentPaneValue['formState'],
      })
      const {rerender} = renderFormView()

      expect(focusFirstDescendantSpy).not.toHaveBeenCalled()

      // User blurs the deep-linked path: focusPath becomes empty. Auto-focus
      // must NOT run, because the user already had a focused path.
      setDocumentPane({
        focusPath: [],
        // @ts-expect-error -- pre-existing, fix later
        formState: {focusPath: []} as DocumentPaneValue['formState'],
      })
      rerender()

      expect(focusFirstDescendantSpy).not.toHaveBeenCalled()
    })

    test('does not auto-focus again after an initially auto-focused path is blurred', ({
      focusFirstDescendantSpy,
      setDocumentPane,
      renderFormView,
    }) => {
      // Initial render: no focused path, so auto-focus kicks in.
      setDocumentPane({focusPath: []})
      const {rerender} = renderFormView()

      expect(focusFirstDescendantSpy).toHaveBeenCalledTimes(1)

      // Simulate a path getting focused (e.g. by the auto-focus mechanism, or
      // by the user).
      setDocumentPane({
        focusPath: ['title'],
        formState: {focusPath: ['title']} as DocumentPaneValue['formState'],
      })
      rerender()

      // The user blurs the path: focusPath becomes empty again. Auto-focus
      // must not run a second time.
      setDocumentPane({focusPath: []})
      rerender()

      expect(focusFirstDescendantSpy).toHaveBeenCalledTimes(1)
    })

    test('focuses the first descendant once the form content appears after mount', async ({
      focusFirstDescendantSpy,
      setDocumentPane,
      renderFormView,
    }) => {
      // Lazy form middleware suspends FormBuilder on first render, so the form element commits
      // with nothing focusable in it and the first attempt finds nothing.
      focusFirstDescendantSpy.mockReturnValueOnce(false).mockReturnValue(true)
      setDocumentPane({focusPath: []})
      renderFormView()

      expect(focusFirstDescendantSpy).toHaveBeenCalledTimes(1)

      // The boundary resolves and the inputs land in the form.
      const form = screen.getByTestId('form-view')
      await appendAndFlush(form)

      expect(focusFirstDescendantSpy).toHaveBeenCalledTimes(2)

      // Focus landed, so later DOM changes in the form are left alone.
      await appendAndFlush(form)

      expect(focusFirstDescendantSpy).toHaveBeenCalledTimes(2)
    })

    test('does not watch the form once the first attempt focused a descendant', async ({
      focusFirstDescendantSpy,
      setDocumentPane,
      renderFormView,
    }) => {
      focusFirstDescendantSpy.mockReturnValue(true)
      setDocumentPane({focusPath: []})
      renderFormView()

      expect(focusFirstDescendantSpy).toHaveBeenCalledTimes(1)

      await appendAndFlush(screen.getByTestId('form-view'))

      expect(focusFirstDescendantSpy).toHaveBeenCalledTimes(1)
    })

    test('leaves focus where the user put it while the form content was loading', async ({
      focusFirstDescendantSpy,
      setDocumentPane,
      renderFormView,
    }) => {
      focusFirstDescendantSpy.mockReturnValue(false)
      setDocumentPane({focusPath: []})
      renderFormView()

      expect(focusFirstDescendantSpy).toHaveBeenCalledTimes(1)

      // The user clicks into search (or any other UI) before the lazy form component resolves.
      const search = appendFocusable(document.body)
      search.focus()
      expect(search).toHaveFocus()

      const form = screen.getByTestId('form-view')
      await appendAndFlush(form)

      expect(focusFirstDescendantSpy).toHaveBeenCalledTimes(1)
      expect(search).toHaveFocus()

      // The observer stood down for good, not just for this mutation.
      await appendAndFlush(form)

      expect(focusFirstDescendantSpy).toHaveBeenCalledTimes(1)
      search.remove()
    })

    test('stands down when focus visited another control and came back to the opener', async ({
      focusFirstDescendantSpy,
      setDocumentPane,
      renderFormView,
    }) => {
      const listItem = appendFocusable(document.body)
      listItem.focus()

      focusFirstDescendantSpy.mockReturnValue(false)
      setDocumentPane({focusPath: []})
      renderFormView()

      expect(focusFirstDescendantSpy).toHaveBeenCalledTimes(1)

      // The user clicks into search and then back onto the list item while the form loads. At
      // mutation time focus sits where it did on commit, but the user has been interacting.
      const search = appendFocusable(document.body)
      search.focus()
      listItem.focus()
      expect(listItem).toHaveFocus()

      await appendAndFlush(screen.getByTestId('form-view'))

      expect(focusFirstDescendantSpy).toHaveBeenCalledTimes(1)
      expect(listItem).toHaveFocus()
      search.remove()
      listItem.remove()
    })

    test('still focuses the form when the element focused before it mounted keeps focus', async ({
      focusFirstDescendantSpy,
      setDocumentPane,
      renderFormView,
    }) => {
      // The list item that opened the document holds focus when the form commits. The synchronous
      // attempt would take focus from it, so the deferred attempt does too.
      const listItem = appendFocusable(document.body)
      listItem.focus()

      focusFirstDescendantSpy.mockReturnValueOnce(false).mockReturnValue(true)
      setDocumentPane({focusPath: []})
      renderFormView()

      expect(focusFirstDescendantSpy).toHaveBeenCalledTimes(1)
      expect(listItem).toHaveFocus()

      await appendAndFlush(screen.getByTestId('form-view'))

      expect(focusFirstDescendantSpy).toHaveBeenCalledTimes(2)
      listItem.remove()
    })
  })

  describe('patch forwarding', () => {
    test('forwards edits to the draft while the draft is displayed', ({
      setDocumentPane,
      renderFormView,
      emitDocumentEvent,
      patchMessages,
    }) => {
      setDocumentPane({displayed: {_id: 'drafts.test-id', _type: 'testType'}})
      renderFormView()

      emitDocumentEvent(remoteEdit('published', 'test-id'))
      emitDocumentEvent(remoteEdit('draft', 'drafts.test-id'))

      expect(patchMessages.map((message) => message.patches)).toEqual([[titlePatch('draft')]])
    })

    test('forwards only edits to the published document while it is displayed', ({
      setDocumentPane,
      renderFormView,
      emitDocumentEvent,
      patchMessages,
    }) => {
      setDocumentPane({displayed: {_id: 'test-id', _type: 'testType'}})
      renderFormView()

      emitDocumentEvent(remoteEdit('draft', 'drafts.test-id'))
      emitDocumentEvent(remoteEdit('published', 'test-id'))

      expect(patchMessages.map((message) => message.patches)).toEqual([[titlePatch('published')]])
    })

    test('forwards only edits to the release version while it is displayed', ({
      setDocumentPane,
      renderFormView,
      emitDocumentEvent,
      patchMessages,
    }) => {
      setDocumentPane({
        displayed: {_id: 'versions.rSpring.test-id', _type: 'testType'},
        targetDocumentState: {
          status: 'ready',
          targetDocument: undefined,
          scopeId: 'rSpring',
          variant: undefined,
          siblings: {published: undefined, draft: undefined, version: undefined},
        },
      })
      renderFormView()

      emitDocumentEvent(remoteEdit('draft', 'drafts.test-id'))
      emitDocumentEvent(remoteEdit('published', 'test-id'))
      emitDocumentEvent(remoteEdit('version', 'versions.rSpring.test-id'))

      expect(patchMessages.map((message) => message.patches)).toEqual([[titlePatch('version')]])
    })

    test('keeps forwarding edits to the draft after the published document is deleted', ({
      setDocumentPane,
      renderFormView,
      emitDocumentEvent,
      patchMessages,
    }) => {
      setDocumentPane({displayed: {_id: 'drafts.test-id', _type: 'testType'}})
      renderFormView()

      emitDocumentEvent(publishedDeletion())
      emitDocumentEvent(remoteEdit('draft', 'drafts.test-id'))

      expect(patchMessages.map((message) => message.patches)).toEqual([[titlePatch('draft')]])
    })

    test('forwards no edits while an older revision is displayed', ({
      setDocumentPane,
      renderFormView,
      emitDocumentEvent,
      patchMessages,
    }) => {
      setDocumentPane({
        displayed: {_id: 'drafts.test-id', _type: 'testType'},
        revisionId: 'rev-1',
      })
      renderFormView()

      emitDocumentEvent(remoteEdit('draft', 'drafts.test-id'))
      emitDocumentEvent(publishedDeletion())

      expect(patchMessages).toEqual([])
    })
  })
})

function titleFor(version: DocumentVariantType) {
  return `Edited in the ${version} document`
}

/** A collaborator's edit to one document of the pair, as `documentEvents` delivers it. */
function remoteEdit(version: DocumentVariantType, documentId: string): DocumentVersionEvent {
  return {
    type: 'mutation',
    version,
    origin: 'remote',
    document: {
      _id: documentId,
      _type: 'testType',
      _rev: 'rev-2',
      _createdAt: '2026-01-01T00:00:00.000Z',
      _updatedAt: '2026-01-01T00:00:00.000Z',
      title: titleFor(version),
    },
    mutations: [{patch: {id: documentId, set: {title: titleFor(version)}}}],
  }
}

/** The patch the form receives for {@link remoteEdit}. */
function titlePatch(version: DocumentVariantType) {
  return {type: 'set', path: ['title'], value: titleFor(version), origin: 'remote'}
}

/**
 * What `documentEvents` delivers when a collaborator deletes the published document, produced by
 * the buffered document the store uses: its `document` is null.
 */
function publishedDeletion(): DocumentVersionEvent {
  const publishedDocument = {
    _id: 'test-id',
    _type: 'testType',
    _rev: 'rev-1',
    _createdAt: '2026-01-01T00:00:00.000Z',
    _updatedAt: '2026-01-01T00:00:00.000Z',
  }
  const listenerEvents = new Subject<ListenerEvent>()
  const buffered = createObservableBufferedDocument(listenerEvents)
  const mutations: DocumentMutationEvent[] = []
  const subscription = buffered.updates$.subscribe((event) => {
    if (event.type === 'mutation') mutations.push(event)
  })

  listenerEvents.next({type: 'snapshot', documentId: 'test-id', document: publishedDocument})
  listenerEvents.next({
    type: 'mutation',
    documentId: 'test-id',
    transactionId: 'delete-transaction',
    mutations: [{delete: {id: 'test-id'}}],
    effects: {apply: [0, null], revert: [0, publishedDocument]},
    previousRev: 'rev-1',
    resultRev: 'rev-2',
    transactionTotalEvents: 1,
    transactionCurrentEvent: 1,
    messageReceivedAt: '2026-01-01T00:00:00.000Z',
    visibility: 'transaction',
    transition: 'disappear',
  })
  subscription.unsubscribe()

  const deletion = mutations.at(0)
  if (!deletion) throw new Error('Deleting the published document emitted no mutation event')
  return {...deletion, version: 'published'}
}

/** Adds a node to `parent` and waits for MutationObserver callbacks to be delivered. */
async function appendAndFlush(parent: HTMLElement) {
  parent.appendChild(document.createElement('input'))
  await new Promise((resolve) => setTimeout(resolve, 0))
}

/** Adds a focusable element outside the form, standing in for search, another pane, or a menu. */
function appendFocusable(parent: HTMLElement) {
  const button = document.createElement('button')
  parent.appendChild(button)
  return button
}
