import {render, screen} from '@testing-library/react'
import {type ContextType, type ReactElement} from 'react'
import {
  CommentsEnabledContext,
  DocumentPaneContext,
  PaneRouterContext,
  PerspectiveContext,
  RouterContext,
} from 'sanity/_singletons'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {mockUseRouterReturn} from '../../../../../../test/mocks/useRouter.mock'
import {type DocumentLayoutProps} from '../../../../config/types'
import {type CommentsProviderProps} from '../../../context/comments/CommentsProvider'
import CommentsDocumentLayout from '../CommentsDocumentLayout'

type DocumentPaneValue = NonNullable<ContextType<typeof DocumentPaneContext>>
type PaneRouterValue = ContextType<typeof PaneRouterContext>
type PerspectiveValue = NonNullable<ContextType<typeof PerspectiveContext>>

let commentsEnabled = true
let enabledProviderMounted = false
let capturedProviderProps: CommentsProviderProps | undefined

vi.mock('../../../context/enabled/CommentsEnabledProvider', async () => {
  const {CommentsEnabledContext: EnabledContext} = await import('sanity/_singletons')
  return {
    CommentsEnabledProvider: ({children}: {children: React.ReactNode}) => {
      enabledProviderMounted = true
      return <EnabledContext value={commentsEnabled}>{children}</EnabledContext>
    },
  }
})

vi.mock('../../../context/comments/CommentsProvider', () => ({
  CommentsProvider: (props: CommentsProviderProps) => {
    capturedProviderProps = props
    return <>{props.children}</>
  },
}))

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

function createPerspective(overrides: Partial<PerspectiveValue> = {}) {
  return {
    selectedPerspectiveName: 'rSomeRelease',
    selectedReleaseId: 'rSomeRelease',
    selectedVariantNames: [],
    selectedPerspective: 'rSomeRelease',
    perspectiveStack: ['rSomeRelease', 'drafts'],
    excludedPerspectives: [],
    ...overrides,
  } as PerspectiveValue
}

function createPaneRouter(overrides: Partial<PaneRouterValue> = {}) {
  return {params: {comment: 'comment-1'}, setParams: vi.fn(), ...overrides} as PaneRouterValue
}

function renderLayout({
  documentPane = createDocumentPane(),
  ancestorEnabled,
}: {
  documentPane?: DocumentPaneValue | null
  ancestorEnabled?: boolean
} = {}) {
  let tree = (
    <CommentsDocumentLayout
      documentId="doc-1"
      documentType="article"
      renderDefault={renderDefault}
    />
  )
  if (ancestorEnabled !== undefined) {
    tree = <CommentsEnabledContext value={ancestorEnabled}>{tree}</CommentsEnabledContext>
  }
  if (documentPane) tree = <DocumentPaneContext value={documentPane}>{tree}</DocumentPaneContext>

  return render(
    <PerspectiveContext value={createPerspective()}>
      <RouterContext value={mockUseRouterReturn}>
        <PaneRouterContext value={createPaneRouter()}>{tree}</PaneRouterContext>
      </RouterContext>
    </PerspectiveContext>,
  )
}

describe('CommentsDocumentLayout (legacy)', () => {
  beforeEach(() => {
    commentsEnabled = true
    enabledProviderMounted = false
    capturedProviderProps = undefined
  })

  it('mounts no comments providers when an ancestor turns comments off', () => {
    renderLayout({ancestorEnabled: false})

    expect(screen.getByTestId('document-layout')).toBeDefined()
    expect(enabledProviderMounted).toBe(false)
    expect(capturedProviderProps).toBeUndefined()
  })

  it('renders the document without comments when no document pane is mounted', () => {
    renderLayout({documentPane: null})

    expect(screen.getByTestId('document-layout')).toBeDefined()
    expect(capturedProviderProps).toBeUndefined()
  })

  it('renders the document without comments when comments are disabled', () => {
    commentsEnabled = false

    renderLayout()

    expect(screen.getByTestId('document-layout')).toBeDefined()
    expect(capturedProviderProps).toBeUndefined()
  })

  it('passes the document pane comments props to the provider', () => {
    renderLayout()

    expect(screen.getByTestId('document-layout')).toBeDefined()
    expect(capturedProviderProps).toMatchObject({
      documentId: 'doc-1',
      documentType: 'article',
      selectedCommentId: 'comment-1',
      isCommentsOpen: false,
      isConnecting: false,
      sortOrder: 'desc',
      type: 'field',
    })
    expect(capturedProviderProps?.getCommentLink).toBeInstanceOf(Function)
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
      })

      expect(capturedProviderProps?.releaseId).toBe('varscope')
    })

    it('is undefined while the target document resolves, rather than the selected release', () => {
      renderLayout()

      expect(capturedProviderProps?.releaseId).toBeUndefined()
    })
  })
})
