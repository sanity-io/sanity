import {act, renderHook} from '@testing-library/react'
import {type ContextType, type ReactNode} from 'react'
import {PaneRouterContext, PerspectiveContext, RouterContext} from 'sanity/_singletons'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {mockUseRouterReturn} from '../../../../../test/mocks/useRouter.mock'
import {
  activeASAPRelease,
  activeCardinalityOneRelease,
} from '../../../releases/__fixtures__/release.fixture'
import {type CommentsDocumentPane, useDocumentPaneComments} from '../useDocumentPaneComments'

type PaneRouterValue = ContextType<typeof PaneRouterContext>
type RouterValue = NonNullable<ContextType<typeof RouterContext>>
type PerspectiveValue = NonNullable<ContextType<typeof PerspectiveContext>>

const resolveIntentLink = vi.fn<RouterValue['resolveIntentLink']>(() => '/intent-link')

function createDocumentPane(overrides: Partial<CommentsDocumentPane> = {}) {
  return {
    connectionState: 'connected',
    onPathOpen: vi.fn(),
    inspector: null,
    openInspector: vi.fn(),
    ...overrides,
  } as CommentsDocumentPane
}

function createPaneRouter(overrides: Partial<PaneRouterValue> = {}) {
  return {params: {}, setParams: vi.fn(), ...overrides} as PaneRouterValue
}

function createPerspective(overrides: Partial<PerspectiveValue> = {}) {
  return {
    selectedPerspectiveName: undefined,
    selectedReleaseId: undefined,
    selectedVariantNames: [],
    selectedPerspective: 'drafts',
    perspectiveStack: ['drafts'],
    excludedPerspectives: [],
    ...overrides,
  } as PerspectiveValue
}

const releasePerspective = createPerspective({
  selectedPerspectiveName: 'rASAP',
  selectedReleaseId: 'rASAP',
  selectedPerspective: activeASAPRelease,
  perspectiveStack: ['rASAP', 'drafts'],
})

function renderDocumentPaneComments({
  documentPane = createDocumentPane(),
  paneRouter = createPaneRouter(),
  router = {...mockUseRouterReturn, resolveIntentLink},
  perspective = createPerspective(),
}: {
  documentPane?: CommentsDocumentPane
  paneRouter?: PaneRouterValue | null
  router?: RouterValue | null
  perspective?: PerspectiveValue
} = {}) {
  function Wrapper({children}: {children: ReactNode}) {
    let tree = children
    if (paneRouter) tree = <PaneRouterContext value={paneRouter}>{tree}</PaneRouterContext>
    if (router) tree = <RouterContext value={router}>{tree}</RouterContext>
    return <PerspectiveContext value={perspective}>{tree}</PerspectiveContext>
  }

  return renderHook(
    () => useDocumentPaneComments({documentId: 'doc-1', documentType: 'article', documentPane}),
    {wrapper: Wrapper},
  ).result.current
}

function commentLink(getCommentLink: ((id: string) => string) | undefined, commentId: string) {
  if (!getCommentLink) throw new Error('No getCommentLink')
  getCommentLink(commentId)
  return {
    params: resolveIntentLink.mock.calls[0][1],
    searchParams: resolveIntentLink.mock.calls[0][2],
  }
}

describe('useDocumentPaneComments', () => {
  beforeEach(() => {
    resolveIntentLink.mockClear()
  })

  describe('without the Structure contexts', () => {
    it('has no comment link when no router is mounted', () => {
      const {getCommentLink} = renderDocumentPaneComments({router: null})

      expect(getCommentLink).toBeUndefined()
    })

    it('has no selected comment, and does not throw when clearing it, without a pane router', () => {
      const {selectedCommentId, onClearSelectedComment} = renderDocumentPaneComments({
        paneRouter: null,
      })

      expect(selectedCommentId).toBeUndefined()
      expect(() => act(() => onClearSelectedComment?.())).not.toThrow()
    })
  })

  describe('pane params', () => {
    it('reads the selected comment from the `comment` param', () => {
      const {selectedCommentId} = renderDocumentPaneComments({
        paneRouter: createPaneRouter({params: {comment: 'comment-1'}}),
      })

      expect(selectedCommentId).toBe('comment-1')
    })

    it('clears the `comment` param and keeps the other params', () => {
      const setParams = vi.fn()
      const {onClearSelectedComment} = renderDocumentPaneComments({
        paneRouter: createPaneRouter({params: {comment: 'comment-1', view: 'form'}, setParams}),
      })

      act(() => onClearSelectedComment?.())

      expect(setParams).toHaveBeenCalledWith({comment: undefined, view: 'form'})
    })
  })

  describe('document pane', () => {
    it('opens the comments inspector', () => {
      const openInspector = vi.fn()
      const {isCommentsOpen, onCommentsOpen} = renderDocumentPaneComments({
        documentPane: createDocumentPane({openInspector}),
      })

      expect(isCommentsOpen).toBe(false)
      act(() => onCommentsOpen?.())

      expect(openInspector).toHaveBeenCalledWith('sanity/comments')
    })

    it('does not reopen the comments inspector when it is open', () => {
      const openInspector = vi.fn()
      const {isCommentsOpen, onCommentsOpen} = renderDocumentPaneComments({
        documentPane: createDocumentPane({
          openInspector,
          inspector: {name: 'sanity/comments'} as CommentsDocumentPane['inspector'],
        }),
      })

      expect(isCommentsOpen).toBe(true)
      act(() => onCommentsOpen?.())

      expect(openInspector).not.toHaveBeenCalled()
    })

    it('is connecting while the document pane connects', () => {
      const {isConnecting} = renderDocumentPaneComments({
        documentPane: createDocumentPane({connectionState: 'connecting'}),
      })

      expect(isConnecting).toBe(true)
    })
  })

  describe('getCommentLink', () => {
    it('links to the comment in the comments inspector', () => {
      const {getCommentLink} = renderDocumentPaneComments()

      expect(commentLink(getCommentLink, 'comment-1')).toEqual({
        params: {id: 'doc-1', type: 'article', inspect: 'sanity/comments', comment: 'comment-1'},
        searchParams: [],
      })
    })

    it('returns an absolute URL', () => {
      const {getCommentLink} = renderDocumentPaneComments()

      expect(getCommentLink?.('comment-1')).toBe(`${window.location.origin}/intent-link`)
    })

    it('adds the perspective search param for a release of many documents', () => {
      const {getCommentLink} = renderDocumentPaneComments({perspective: releasePerspective})

      expect(commentLink(getCommentLink, 'comment-1')).toEqual({
        params: {id: 'doc-1', type: 'article', inspect: 'sanity/comments', comment: 'comment-1'},
        searchParams: [['perspective', 'rASAP']],
      })
    })

    it('adds the scheduledDraft param, and no perspective search param, for a scheduled draft', () => {
      const {getCommentLink} = renderDocumentPaneComments({
        perspective: createPerspective({
          selectedReleaseId: 'rCardinalityOne',
          selectedPerspectiveName: 'rCardinalityOne',
          selectedPerspective: activeCardinalityOneRelease,
        }),
      })

      expect(commentLink(getCommentLink, 'comment-1')).toEqual({
        params: {
          id: 'doc-1',
          type: 'article',
          inspect: 'sanity/comments',
          comment: 'comment-1',
          scheduledDraft: 'rCardinalityOne',
        },
        searchParams: [],
      })
    })

    it('adds the variant search param after the perspective search param', () => {
      const {getCommentLink} = renderDocumentPaneComments({
        perspective: createPerspective({
          ...releasePerspective,
          selectedVariantNames: ['alpha-audience'],
        }),
      })

      expect(commentLink(getCommentLink, 'comment-1').searchParams).toEqual([
        ['perspective', 'rASAP'],
        ['variant', 'variant:alpha-audience'],
      ])
    })
  })
})
