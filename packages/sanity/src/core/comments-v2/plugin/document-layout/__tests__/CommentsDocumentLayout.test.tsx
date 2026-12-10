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
    value: {_id: 'doc-1', _type: 'article'},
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

const releasePerspective = createPerspective({
  selectedPerspectiveName: 'rASAP',
  selectedReleaseId: 'rASAP',
  selectedPerspective: activeASAPRelease,
  perspectiveStack: ['rASAP', 'drafts'],
})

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

describe('CommentsDocumentLayout (v2)', () => {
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

  describe('groupId and versionId', () => {
    function versionIdFor(documentId: string, perspective?: PerspectiveValue) {
      renderLayout({
        documentPane: createDocumentPane({value: {_id: documentId, _type: 'article'}}),
        perspective,
      })
      return capturedProviderProps?.versionId
    }

    it('groups the comments under the published id', () => {
      renderLayout()

      expect(capturedProviderProps?.groupId).toBe('doc-1')
    })

    it('targets the draft in the drafts perspective before the draft exists', () => {
      // The pane still reports the published id until the first edit creates the draft. Comments
      // made now belong to the draft, so they keep their range as the draft is edited.
      expect(versionIdFor('doc-1')).toBe('drafts.doc-1')
    })

    it('targets the draft in the drafts perspective once the draft exists', () => {
      expect(versionIdFor('drafts.doc-1')).toBe('drafts.doc-1')
    })

    it('targets the published document in the published perspective', () => {
      const published = createPerspective({
        selectedPerspectiveName: 'published',
        selectedPerspective: 'published',
      })

      expect(versionIdFor('drafts.doc-1', published)).toBe('doc-1')
    })

    it('targets the release version before the version document exists', () => {
      expect(versionIdFor('doc-1', releasePerspective)).toBe('versions.rASAP.doc-1')
    })

    it('targets the release version once the version exists', () => {
      expect(versionIdFor('versions.rASAP.doc-1', releasePerspective)).toBe('versions.rASAP.doc-1')
    })

    it('uses the resolved document id for a variant, rather than deriving a draft', () => {
      // Variant scopes are opaque and server-assigned; deriving `drafts.doc-1` here would file the
      // comment against the base pair instead of the variant document on screen.
      const variant = createPerspective({selectedVariantNames: ['alpha-audience']})

      expect(versionIdFor('versions.varscope.doc-1', variant)).toBe('versions.varscope.doc-1')
    })

    it('prefers the variant document over the release version when both are selected', () => {
      const releaseAndVariant = createPerspective({
        ...releasePerspective,
        selectedVariantNames: ['alpha-audience'],
      })

      expect(versionIdFor('versions.varscope.doc-1', releaseAndVariant)).toBe(
        'versions.varscope.doc-1',
      )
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
      renderLayout({perspective: releasePerspective})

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
          ...releasePerspective,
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
