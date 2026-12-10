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
import {activeASAPRelease} from '../../../../releases/__fixtures__/release.fixture'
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
    value: {_id: 'doc-1', _type: 'article'},
    ...overrides,
  } as DocumentPaneValue
}

function createPaneRouter(overrides: Partial<PaneRouterValue> = {}) {
  return {params: {comment: 'comment-1'}, setParams: vi.fn(), ...overrides} as PaneRouterValue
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
  perspective = createPerspective(),
  ancestorEnabled,
}: {
  documentPane?: DocumentPaneValue | null
  perspective?: PerspectiveValue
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
    <PerspectiveContext value={perspective}>
      <RouterContext value={mockUseRouterReturn}>
        <PaneRouterContext value={createPaneRouter()}>{tree}</PaneRouterContext>
      </RouterContext>
    </PerspectiveContext>,
  )
}

describe('CommentsDocumentLayout (v2)', () => {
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
      groupId: 'doc-1',
      documentType: 'article',
      selectedCommentId: 'comment-1',
      isCommentsOpen: false,
      isConnecting: false,
      sortOrder: 'desc',
      type: 'field',
    })
    expect(capturedProviderProps?.getCommentLink).toBeInstanceOf(Function)
  })

  describe('versionId', () => {
    function versionIdFor(documentId: string, perspective?: PerspectiveValue) {
      renderLayout({
        documentPane: createDocumentPane({value: {_id: documentId, _type: 'article'}}),
        perspective,
      })
      return capturedProviderProps?.versionId
    }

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
})
