import {type CurrentUser} from '@sanity/types'
import {render, screen} from '@testing-library/react'
import {CommentsContextV2} from 'sanity/_singletons'
import {describe, expect, test, vi} from 'vitest'

import {createTestProvider} from '../../../../../test/testUtils/TestProvider'
import {type CommentsContextValue} from '../../context/comments/types'
import {commentsUsEnglishLocaleBundle} from '../../i18n'
import {type CommentDocument} from '../../types'
import {CommentsListItemLayout, getForeignCommentOrigin} from './CommentsListItemLayout'

function commentWithSource(versionId: string | undefined) {
  return {target: {sourceDocumentId: versionId}} as CommentDocument
}

describe('getForeignCommentOrigin', () => {
  test('returns null when the comment was made on that document', () => {
    expect(getForeignCommentOrigin(commentWithSource('drafts.doc-1'), 'drafts.doc-1')).toBeNull()
  })

  test('returns null when origin is unknown', () => {
    expect(getForeignCommentOrigin(commentWithSource(undefined), 'drafts.doc-1')).toBeNull()
  })

  test('returns null when the viewed document is unknown', () => {
    expect(getForeignCommentOrigin(commentWithSource('drafts.doc-1'), undefined)).toBeNull()
  })

  test('returns published when comparing against a draft id', () => {
    expect(getForeignCommentOrigin(commentWithSource('doc-1'), 'drafts.doc-1')).toBe('published')
  })

  test('returns draft when comparing against a published id', () => {
    expect(getForeignCommentOrigin(commentWithSource('drafts.doc-1'), 'doc-1')).toBe('draft')
  })

  test('returns null for version ids', () => {
    expect(
      getForeignCommentOrigin(commentWithSource('versions.rSummer.doc-1'), 'drafts.doc-1'),
    ).toBeNull()
    expect(getForeignCommentOrigin(commentWithSource('doc-1'), 'versions.rSummer.doc-1')).toBeNull()
    expect(
      getForeignCommentOrigin(
        commentWithSource('versions.rSummer.doc-1'),
        'versions.rWinter.doc-1',
      ),
    ).toBeNull()
  })
})

describe('CommentsListItemLayout', () => {
  test('renders a comment without `_system` as an unknown user', async () => {
    const wrapper = await createTestProvider({resources: [commentsUsEnglishLocaleBundle]})

    const currentUser = {
      id: 'p-me',
      name: 'Me',
      email: 'me@example.com',
      // oxlint-disable-next-line no-deprecated -- `role` is still required by the `CurrentUser` type
      role: 'administrator',
      roles: [],
      provider: 'google',
      sanityUserId: 'u-me',
    } satisfies CurrentUser

    const comments: CommentsContextValue = {
      groupId: 'doc',
      documentType: 'article',
      versionId: 'doc',
      getComment: () => undefined,
      readOnly: false,
      comments: {data: {open: [], resolved: []}, error: null, loading: false},
      operation: {
        create: vi.fn(),
        remove: vi.fn(),
        update: vi.fn(),
        updateRange: vi.fn(),
        react: vi.fn(),
      },
      mentionOptions: {data: [], error: null, loading: false},
      status: 'open',
      setStatus: vi.fn(),
    }

    const comment: CommentDocument = {
      _type: 'sanity.comment',
      _id: 'comment-1',
      _rev: '1',
      _createdAt: '2024-01-01T00:00:00Z',
      message: null,
      threadId: 'comment-1',
      status: 'open',
      reactions: null,
      target: {
        sourceDocumentId: 'doc',
        documentType: 'article',
        document: {_ref: 'dataset:production:doc', _type: 'globalDocumentReference', _weak: true},
        path: {field: 'title'},
      },
    }

    render(
      <CommentsContextV2 value={comments}>
        <CommentsListItemLayout
          comment={comment}
          currentUser={currentUser}
          mentionOptions={comments.mentionOptions}
          mode="default"
          onDelete={vi.fn()}
          onEdit={vi.fn()}
        />
      </CommentsContextV2>,
      {wrapper},
    )

    expect(await screen.findByText('Unknown user')).toBeInTheDocument()
  })
})
