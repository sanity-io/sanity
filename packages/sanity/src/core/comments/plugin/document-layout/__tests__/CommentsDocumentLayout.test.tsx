import {act, render, screen} from '@testing-library/react'
import {type ContextType, type ReactElement} from 'react'
import {
  DocumentPaneContext,
  PaneRouterContext,
  PerspectiveContext,
  RouterContext,
} from 'sanity/_singletons'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {mockUseRouterReturn} from '../../../../../../test/mocks/useRouter.mock'
import {type DocumentLayoutProps} from '../../../../config/types'
import {
  activeASAPRelease,
  activeCardinalityOneRelease,
} from '../../../../releases/__fixtures__/release.fixture'
import {type CommentsProviderProps} from '../../../context/comments/CommentsProvider'
import CommentsDocumentLayout from '../CommentsDocumentLayout'

type DocumentPaneValue = NonNullable<ContextType<typeof DocumentPaneContext>>
type PaneRouterValue = ContextType<typeof PaneRouterContext>
type RouterValue = NonNullable<ContextType<typeof RouterContext>>
type PerspectiveValue = NonNullable<ContextType<typeof PerspectiveContext>>

let commentsEnabled = true
let capturedProviderProps: CommentsProviderProps | undefined

vi.mock('../../../context/enabled/CommentsEnabledProvider', async () => {
  const {CommentsEnabledContext} = await import('sanity/_singletons')
  return {
    CommentsEnabledProvider: ({children}: {children: React.ReactNode}) => (
      <CommentsEnabledContext value={commentsEnabled}>{children}</CommentsEnabledContext>
    ),
  }
})

vi.mock('../../../context/comments/CommentsProvider', () => ({
  CommentsProvider: (props: CommentsProviderProps) => {
    capturedProviderProps = props
    return <>{props.children}</>
  },
}))

const resolveIntentLink = vi.fn<RouterValue['resolveIntentLink']>(() => '/intent-link')

function renderDefault(props: DocumentLayoutProps): ReactElement {
  return <div data-testid="document-layout">{props.documentId}</div>
}

function createDocumentPane(overrides: Partial<DocumentPaneValue> = {}) {
  return {
    connectionState: 'connected',
    onPathOpen: vi.fn(),
    inspector: null,
    openInspector: vi.fn(),
    targetDocumentState: {status: 'resolving'},
    ...overrides,
  } as DocumentPaneValue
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

function renderLayout({
  documentPane = createDocumentPane(),
  paneRouter = createPaneRouter(),
  router = {...mockUseRouterReturn, resolveIntentLink},
  perspective = createPerspective(),
}: {
  documentPane?: DocumentPaneValue | null
  paneRouter?: PaneRouterValue | null
  router?: RouterValue | null
  perspective?: PerspectiveValue
} = {}) {
  let tree = (
    <CommentsDocumentLayout
      documentId="doc-1"
      documentType="article"
      renderDefault={renderDefault}
    />
  )
  if (documentPane) tree = <DocumentPaneContext value={documentPane}>{tree}</DocumentPaneContext>
  if (paneRouter) tree = <PaneRouterContext value={paneRouter}>{tree}</PaneRouterContext>
  if (router) tree = <RouterContext value={router}>{tree}</RouterContext>

  return render(<PerspectiveContext value={perspective}>{tree}</PerspectiveContext>)
}

function commentLink(commentId: string) {
  const getCommentLink = capturedProviderProps?.getCommentLink
  if (!getCommentLink) throw new Error('CommentsProvider received no getCommentLink')
  getCommentLink(commentId)
  return {
    params: resolveIntentLink.mock.calls[0][1],
    searchParams: resolveIntentLink.mock.calls[0][2],
  }
}

describe('CommentsDocumentLayout (legacy)', () => {
  beforeEach(() => {
    commentsEnabled = true
    capturedProviderProps = undefined
    resolveIntentLink.mockClear()
  })

  describe('without the Structure contexts', () => {
    it('renders the document without comments when no document pane is mounted', () => {
      renderLayout({documentPane: null})

      expect(screen.getByTestId('document-layout')).toBeDefined()
      expect(capturedProviderProps).toBeUndefined()
    })

    it('mounts comments without a comment link when no router is mounted', () => {
      renderLayout({router: null})

      expect(capturedProviderProps).toBeDefined()
      expect(capturedProviderProps?.getCommentLink).toBeUndefined()
    })

    it('does not throw when clearing the selected comment without a pane router', () => {
      renderLayout({paneRouter: null})

      expect(capturedProviderProps?.selectedCommentId).toBeUndefined()
      expect(() => act(() => capturedProviderProps?.onClearSelectedComment?.())).not.toThrow()
    })
  })

  it('renders the document without comments when comments are disabled', () => {
    commentsEnabled = false

    renderLayout()

    expect(screen.getByTestId('document-layout')).toBeDefined()
    expect(capturedProviderProps).toBeUndefined()
  })

  describe('pane params', () => {
    it('reads the selected comment from the `comment` param', () => {
      renderLayout({paneRouter: createPaneRouter({params: {comment: 'comment-1'}})})

      expect(capturedProviderProps?.selectedCommentId).toBe('comment-1')
    })

    it('clears the `comment` param and keeps the other params', () => {
      const setParams = vi.fn()
      renderLayout({
        paneRouter: createPaneRouter({params: {comment: 'comment-1', view: 'form'}, setParams}),
      })

      act(() => capturedProviderProps?.onClearSelectedComment?.())

      expect(setParams).toHaveBeenCalledWith({comment: undefined, view: 'form'})
    })
  })

  describe('inspector', () => {
    it('opens the comments inspector', () => {
      const openInspector = vi.fn()
      renderLayout({documentPane: createDocumentPane({openInspector})})

      expect(capturedProviderProps?.isCommentsOpen).toBe(false)
      act(() => capturedProviderProps?.onCommentsOpen?.())

      expect(openInspector).toHaveBeenCalledWith('sanity/comments')
    })

    it('does not reopen the comments inspector when it is open', () => {
      const openInspector = vi.fn()
      renderLayout({
        documentPane: createDocumentPane({
          openInspector,
          inspector: {name: 'sanity/comments'} as DocumentPaneValue['inspector'],
        }),
      })

      expect(capturedProviderProps?.isCommentsOpen).toBe(true)
      act(() => capturedProviderProps?.onCommentsOpen?.())

      expect(openInspector).not.toHaveBeenCalled()
    })
  })

  describe('releaseId', () => {
    it('is the scope of the resolved target document', () => {
      renderLayout({
        documentPane: createDocumentPane({
          targetDocumentState: {
            status: 'ready',
            scopeId: 'varscope',
            targetDocument: undefined,
            variant: undefined,
            siblings: {published: undefined, draft: undefined, version: undefined},
          } as DocumentPaneValue['targetDocumentState'],
        }),
        perspective: createPerspective({
          selectedReleaseId: 'rSomeRelease',
          selectedPerspectiveName: 'rSomeRelease',
        }),
      })

      expect(capturedProviderProps?.releaseId).toBe('varscope')
    })

    it('is undefined while the target document resolves, rather than the selected release', () => {
      renderLayout({
        perspective: createPerspective({
          selectedReleaseId: 'rSomeRelease',
          selectedPerspectiveName: 'rSomeRelease',
        }),
      })

      expect(capturedProviderProps?.releaseId).toBeUndefined()
    })
  })

  describe('getCommentLink', () => {
    it('links to the comment in the comments inspector', () => {
      renderLayout()

      expect(commentLink('comment-1')).toEqual({
        params: {id: 'doc-1', type: 'article', inspect: 'sanity/comments', comment: 'comment-1'},
        searchParams: [],
      })
    })

    it('returns an absolute URL', () => {
      renderLayout()

      expect(capturedProviderProps?.getCommentLink?.('comment-1')).toBe(
        `${window.location.origin}/intent-link`,
      )
    })

    it('adds the perspective search param for a release of many documents', () => {
      renderLayout({
        perspective: createPerspective({
          selectedReleaseId: 'rASAP',
          selectedPerspectiveName: 'rASAP',
          selectedPerspective: activeASAPRelease,
        }),
      })

      expect(commentLink('comment-1')).toEqual({
        params: {id: 'doc-1', type: 'article', inspect: 'sanity/comments', comment: 'comment-1'},
        searchParams: [['perspective', 'rASAP']],
      })
    })

    it('adds the scheduledDraft param, and no perspective search param, for a scheduled draft', () => {
      renderLayout({
        perspective: createPerspective({
          selectedReleaseId: 'rCardinalityOne',
          selectedPerspectiveName: 'rCardinalityOne',
          selectedPerspective: activeCardinalityOneRelease,
        }),
      })

      expect(commentLink('comment-1')).toEqual({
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
      renderLayout({
        perspective: createPerspective({
          selectedReleaseId: 'rASAP',
          selectedPerspectiveName: 'rASAP',
          selectedPerspective: activeASAPRelease,
          selectedVariantNames: ['alpha-audience'],
        }),
      })

      expect(commentLink('comment-1').searchParams).toEqual([
        ['perspective', 'rASAP'],
        ['variant', 'variant:alpha-audience'],
      ])
    })
  })
})
