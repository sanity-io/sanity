import {type CurrentUser, type PortableTextBlock} from '@sanity/types'
import noop from 'lodash-es/noop.js'
import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {LocaleProvider} from '../../../../i18n/components/LocaleProvider'
import {commentsUsEnglishLocaleBundle} from '../../../i18n'
import {type CommentDocument} from '../../../types'
import {CommentsListItem} from '../CommentsListItem'

const currentUser: CurrentUser = {
  id: 'doug',
  sanityUserId: 'doug',
  name: 'Doug',
  email: 'doug@sanity.io',
  // oxlint-disable-next-line no-deprecated -- the type still requires `role`
  role: 'administrator',
  roles: [],
}

const MESSAGE: PortableTextBlock[] = [
  {
    _type: 'block',
    _key: 'block',
    style: 'normal',
    markDefs: [],
    children: [{_type: 'span', _key: 'span', marks: [], text: 'Looks good to me'}],
  },
]

const COMMENT: CommentDocument = {
  _type: 'comment',
  _id: 'comment',
  _rev: '1',
  _createdAt: '2026-01-01T00:00:00Z',
  authorId: 'doug',
  message: MESSAGE,
  threadId: 'thread',
  status: 'open',
  reactions: null,
  target: {
    documentType: 'article',
    document: {_ref: 'doc', _type: 'reference', _weak: true},
    path: {field: 'title'},
  },
}

const MENTION_OPTIONS = {data: [], loading: false, error: null}

const REPLY: CommentDocument = {
  ...COMMENT,
  _id: 'reply',
  parentCommentId: 'comment',
  message: [
    {
      ...MESSAGE[0],
      children: [{_type: 'span', _key: 'span', marks: [], text: 'Agreed'}],
    },
  ],
}

function ListItemHarness({
  isSelected = false,
  replies = [],
}: {
  isSelected?: boolean
  replies?: CommentDocument[]
}) {
  return (
    <TestWrapper i18nBundles={[commentsUsEnglishLocaleBundle]} schemaTypes={[]}>
      <LocaleProvider>
        <div style={{width: 360}}>
          <CommentsListItem
            currentUser={currentUser}
            isSelected={isSelected}
            mentionOptions={MENTION_OPTIONS}
            mode="default"
            onCreateRetry={noop}
            onDelete={noop}
            onEdit={noop}
            onReply={noop}
            onStatusChange={noop}
            parentComment={COMMENT}
            replies={replies}
          />
        </div>
      </LocaleProvider>
    </TestWrapper>
  )
}

const contextMenu = () => document.querySelector<HTMLElement>('[data-root-menu="true"]')

describe('Comments', () => {
  describe('CommentsListItem', () => {
    it('shows the comment actions only while the comment is hovered', async () => {
      void render(<ListItemHarness />)
      const $item = page.getByTestId('comments-list-item')
      await expect.element($item).toBeVisible()

      await expect.poll(() => getComputedStyle(contextMenu()!).opacity).toBe('0')
      expect(getComputedStyle(contextMenu()!).position).toBe('absolute')

      await userEvent.hover($item)
      await expect.poll(() => getComputedStyle(contextMenu()!).opacity).toBe('1')

      await userEvent.unhover($item)
      await expect.poll(() => getComputedStyle(contextMenu()!).opacity).toBe('0')
    })

    it('reveals only the parent comment actions while the thread is hovered', async () => {
      void render(<ListItemHarness replies={[REPLY]} />)
      await expect.element(page.getByText('Agreed')).toBeVisible()
      const replyMenu = () => document.querySelector<HTMLElement>('[data-root-menu="false"]')

      await userEvent.hover(page.getByText('Looks good to me'))
      await expect.poll(() => getComputedStyle(contextMenu()!).opacity).toBe('1')
      expect(getComputedStyle(replyMenu()!).opacity).toBe('0')

      await userEvent.hover(page.getByText('Agreed'))
      await expect.poll(() => getComputedStyle(replyMenu()!).opacity).toBe('1')
    })

    it('highlights the selected thread', async () => {
      void render(<ListItemHarness isSelected />)
      const $item = page.getByTestId('comments-list-item')
      await expect.element($item).toBeVisible()
      expect($item.element().getAttribute('data-active')).toBe('true')

      const selected = getComputedStyle($item.element()).backgroundColor
      expect(selected).not.toBe('rgba(0, 0, 0, 0)')
    })
  })
})
