import {describe, expect, it, vi} from 'vitest'
import {render} from 'vitest-browser-react'
import {page} from 'vitest/browser'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {LocaleProvider} from '../../../../../core/i18n/components/LocaleProvider'
import {type EditDocumentVersionEvent} from '../../../../../core/store/events/types'
import {type OAuthActorLookup} from '../../../../../core/store/oauthActor/useOAuthActors'
import {DocumentStatusBar} from '../DocumentStatusBar'

const CONTENT_AGENT = 'urn:io.sanity:oauth-client:oc-content-agent'
const TIMESTAMP = '2020-06-15T12:00:00.000Z'

const APP_EDIT_EVENT: EditDocumentVersionEvent = {
  type: 'editDocumentVersion',
  id: 'edit-1',
  timestamp: TIMESTAMP,
  author: 'doug',
  actor: CONTENT_AGENT,
  documentVariantType: 'draft',
  documentId: 'drafts.article-1',
  contributors: ['doug'],
  revisionId: 'rev-1',
  transactions: [
    {
      type: 'editTransaction',
      author: 'doug',
      actor: CONTENT_AGENT,
      timestamp: TIMESTAMP,
      revisionId: 'rev-1',
    },
  ],
}

vi.mock('../../useDocumentPane', () => ({
  useDocumentPane: () => ({
    editState: {ready: true, published: {_id: 'article-1'}},
    revisionNotFound: false,
    targetDocumentState: {status: 'ready', targetDocument: {_id: 'drafts.article-1'}},
    inspector: undefined,
    onHistoryOpen: () => undefined,
    onHistoryClose: () => undefined,
  }),
}))
vi.mock('../../useDocumentPaneInfo', () => ({
  useDocumentPaneInfo: () => ({documentId: 'article-1', documentType: 'article'}),
}))
vi.mock('../../../../components/paneRouter/usePaneRouter', () => ({
  usePaneRouter: () => ({params: {}}),
}))
vi.mock('../../../../../core/hooks/useSyncState', () => ({
  useSyncState: () => ({isSyncing: false}),
}))
vi.mock('../../../../../core/store/events/EventsProvider', () => ({
  useEvents: () => ({events: [APP_EDIT_EVENT], loading: false}),
}))
vi.mock('../../../../../core/store/oauthActor/useOAuthActors', () => ({
  useOAuthActors: (actorIds: string[]): OAuthActorLookup[] =>
    actorIds.map((actorId) => ({
      actorId,
      status: 'resolved',
      displayName: 'An Application With A Very Long Name Indeed',
    })),
}))
vi.mock('../../../../../core/components/userAvatar/UserAvatar', () => ({
  UserAvatar: () => <span style={{display: 'block', width: 25, height: 25}} />,
  AvatarSkeleton: () => <span />,
}))
vi.mock('../DocumentBadges', () => ({DocumentBadges: () => null}))
vi.mock('../DocumentStatusBarActions', () => ({
  DocumentStatusBarActions: () => (
    <div data-testid="actions" style={{width: 160, height: 33, flexShrink: 0}} />
  ),
  HistoryStatusBarActions: () => null,
}))

function NarrowDocumentPane({actorAttributionEnabled}: {actorAttributionEnabled: boolean}) {
  return (
    <TestWrapper
      schemaTypes={[]}
      betaFeatures={{actorAttribution: {enabled: actorAttributionEnabled}}}
    >
      <LocaleProvider>
        <div data-testid="narrow-document-pane" style={{width: 340}}>
          <DocumentStatusBar />
        </div>
      </LocaleProvider>
    </TestWrapper>
  )
}

const isStatusClipped = (status: Element) =>
  [status, ...status.querySelectorAll('*')].some(
    (element) => element.scrollWidth > element.clientWidth,
  )

describe('DocumentStatusBar', () => {
  it('truncates a long status line in a narrow pane and keeps it clear of the actions', async () => {
    await render(<NarrowDocumentPane actorAttributionEnabled />)

    const status = page.getByTestId('pane-footer-document-status')
    await expect.element(status).toBeVisible()
    const paneRight = page
      .getByTestId('narrow-document-pane')
      .element()
      .getBoundingClientRect().right
    const actions = page.getByTestId('actions').element().getBoundingClientRect()

    expect(status.element().textContent).toContain('via An Application With A Very Long Name')
    expect(isStatusClipped(status.element())).toBe(true)
    expect(actions.right).toBeLessThanOrEqual(paneRight)
    expect(status.element().getBoundingClientRect().right).toBeLessThanOrEqual(actions.left)
  })

  it('leaves the status line untruncated while the beta flag is off', async () => {
    await render(<NarrowDocumentPane actorAttributionEnabled={false} />)

    const status = page.getByTestId('pane-footer-document-status')
    await expect.element(status).toBeVisible()

    expect(status.element().textContent).not.toContain('via')
    expect(isStatusClipped(status.element())).toBe(false)
  })
})
