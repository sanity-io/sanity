import {render, screen} from '@testing-library/react'
import {type ComponentType, type ReactNode} from 'react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {createTestProvider} from '../../../../../test/testUtils/TestProvider'
import {useEvents} from '../../../../core/store/events/EventsProvider'
import {getContributorActors} from '../../../../core/store/events/getContributorActors'
import {
  type DocumentGroupEvent,
  type EditDocumentVersionEvent,
  type PublishDocumentVersionEvent,
} from '../../../../core/store/events/types'
import {type OAuthActorLookup} from '../../../../core/store/oauthActor/useOAuthActors'
import {useDocumentPane} from '../useDocumentPane'
import {DocumentStatusLine} from './DocumentStatusLine'

const CONTENT_AGENT = 'urn:io.sanity:oauth-client:oc-content-agent'
const OTHER_STUDIO = 'urn:io.sanity:oauth-client:oc-other-studio'
const TIMESTAMP = '2020-06-15T12:00:00.000Z'

vi.mock('../useDocumentPane', () => ({useDocumentPane: vi.fn()}))
vi.mock('../useDocumentPaneInfo', () => ({
  useDocumentPaneInfo: () => ({documentId: 'article-1', documentType: 'article'}),
}))
vi.mock('../../../../core/hooks/useSyncState', () => ({
  useSyncState: () => ({isSyncing: false}),
}))
vi.mock('../../../../core/components/userAvatar/UserAvatar', () => ({
  UserAvatar: () => <span data-testid="user-avatar" />,
  AvatarSkeleton: () => <span />,
}))
vi.mock('../../../../core/store/events/EventsProvider', () => ({useEvents: vi.fn()}))
vi.mock('../../../../core/store/oauthActor/useOAuthActors', () => ({
  useOAuthActors: (actorIds: string[]): OAuthActorLookup[] =>
    actorIds.map((actorId) =>
      actorId === 'urn:io.sanity:oauth-client:oc-other-studio'
        ? {actorId, status: 'studio'}
        : {actorId, status: 'resolved', displayName: 'Content Agent'},
    ),
}))

const APP_EDIT_EVENT: EditDocumentVersionEvent = {
  type: 'editDocumentVersion',
  id: 'edit-2',
  timestamp: TIMESTAMP,
  author: 'doug',
  actor: CONTENT_AGENT,
  documentVariantType: 'draft',
  documentId: 'drafts.article-1',
  contributors: ['doug'],
  revisionId: 'rev-2',
  transactions: [
    {
      type: 'editTransaction',
      author: 'doug',
      actor: CONTENT_AGENT,
      timestamp: TIMESTAMP,
      revisionId: 'rev-2',
    },
  ],
}

const DIRECT_EDIT_EVENT: EditDocumentVersionEvent = {
  ...APP_EDIT_EVENT,
  actor: undefined,
  transactions: [{...APP_EDIT_EVENT.transactions[0], actor: undefined}],
}

const APP_PUBLISH_EVENT: PublishDocumentVersionEvent = {
  type: 'publishDocumentVersion',
  id: 'publish-1',
  timestamp: TIMESTAMP,
  author: 'doug',
  actor: CONTENT_AGENT,
  documentVariantType: 'published',
  documentId: 'article-1',
  revisionId: 'rev-3',
  versionId: 'drafts.article-1',
  publishCause: 'document.publish',
}

function showEvents(events: DocumentGroupEvent[]) {
  vi.mocked(useEvents).mockReturnValue({events, loading: false} as never)
}

describe('DocumentStatusLine actor attribution', () => {
  let EnabledProvider: ComponentType<{children?: ReactNode}>

  beforeEach(async () => {
    EnabledProvider = await createTestProvider({
      config: {beta: {actorAttribution: {enabled: true}}},
    })
    vi.mocked(useDocumentPane).mockReturnValue({
      value: {_updatedAt: TIMESTAMP},
      targetDocumentState: {status: 'ready', targetDocument: null},
      editState: {
        ready: true,
        draft: {_updatedAt: TIMESTAMP, _createdAt: '2020-06-14T12:00:00.000Z'},
      },
      inspector: null,
      onHistoryOpen: vi.fn(),
      onHistoryClose: vi.fn(),
    } as never)
  })

  it('badges the latest edit and names the app it was made through', async () => {
    showEvents([APP_EDIT_EVENT])
    render(<DocumentStatusLine />, {wrapper: EnabledProvider})

    const status = await screen.findByTestId('pane-footer-document-status')
    expect(status.textContent).toContain('· via Content Agent')
    expect(screen.getAllByTestId('actor-badge')).toHaveLength(1)
  })

  it('claims only the newest change, so a direct edit after an app edit shows no app', async () => {
    const event: EditDocumentVersionEvent = {
      ...DIRECT_EDIT_EVENT,
      transactions: [
        DIRECT_EDIT_EVENT.transactions[0],
        {...APP_EDIT_EVENT.transactions[0], revisionId: 'rev-1'},
      ],
    }
    showEvents([event])
    render(<DocumentStatusLine />, {wrapper: EnabledProvider})

    const status = await screen.findByTestId('pane-footer-document-status')
    expect(status.textContent).toContain('Edited')
    expect(status.textContent).not.toContain('via')
    expect(screen.queryAllByTestId('actor-badge')).toHaveLength(0)
    expect(getContributorActors(event)).toEqual(new Map([['doug', [CONTENT_AGENT]]]))
  })

  it('shows no app when the newest change came through another Studio after an app edit', async () => {
    const event: EditDocumentVersionEvent = {
      ...APP_EDIT_EVENT,
      actor: OTHER_STUDIO,
      transactions: [
        {...APP_EDIT_EVENT.transactions[0], actor: OTHER_STUDIO},
        {...APP_EDIT_EVENT.transactions[0], revisionId: 'rev-1'},
      ],
    }
    showEvents([event])
    render(<DocumentStatusLine />, {wrapper: EnabledProvider})

    const status = await screen.findByTestId('pane-footer-document-status')
    expect(status.textContent).toContain('Edited')
    expect(status.textContent).not.toContain('via')
    expect(screen.queryAllByTestId('actor-badge')).toHaveLength(0)
    expect(screen.getByTestId('user-avatar')).toBeTruthy()
  })

  it('shows no badge while the beta flag is off', async () => {
    const DefaultProvider = await createTestProvider()
    showEvents([APP_EDIT_EVENT])
    render(<DocumentStatusLine />, {wrapper: DefaultProvider})

    const status = await screen.findByTestId('pane-footer-document-status')
    expect(status.textContent).toContain('Edited')
    expect(status.textContent).not.toContain('via')
    expect(screen.queryAllByTestId('actor-badge')).toHaveLength(0)
  })
})
