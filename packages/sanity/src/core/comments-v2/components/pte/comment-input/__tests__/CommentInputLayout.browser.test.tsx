import {type CurrentUser} from '@sanity/types'
import noop from 'lodash-es/noop.js'
import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {TestWrapper} from '../../../../../../../test/browser/TestWrapper'
import {commentsUsEnglishLocaleBundle} from '../../../../i18n'
import {CommentInput} from '../CommentInput'

const currentUser: CurrentUser = {
  id: 'doug',
  sanityUserId: 'doug',
  name: 'Doug',
  email: 'doug@sanity.io',
  // oxlint-disable-next-line no-deprecated -- the type still requires `role`
  role: 'administrator',
  roles: [],
}

const MENTION_OPTIONS = {data: [], loading: false, error: null}

function InputHarness({expandOnFocus}: {expandOnFocus: boolean}) {
  return (
    <TestWrapper i18nBundles={[commentsUsEnglishLocaleBundle]} schemaTypes={[]}>
      <CommentInput
        currentUser={currentUser}
        expandOnFocus={expandOnFocus}
        mentionOptions={MENTION_OPTIONS}
        onChange={noop}
        onDiscardConfirm={noop}
        onSubmit={noop}
        value={null}
      />
      <button type="button">elsewhere</button>
    </TestWrapper>
  )
}

const actions = () => document.querySelector<HTMLElement>('[data-ui="CommentInputActions"]')
const root = () => document.getElementById('comment-input-root')

describe('Comments', () => {
  describe('CommentInput layout', () => {
    it('collapses to its placeholder until it has focus when it expands on focus', async () => {
      void render(<InputHarness expandOnFocus />)
      const $editable = page.getByTestId('comment-input-editable')
      await expect.element($editable).toBeVisible()

      expect(root()?.getAttribute('data-expand-on-focus')).toBe('true')
      expect(getComputedStyle(actions()!).display).toBe('none')
      expect(getComputedStyle(root()!).boxShadow).toBe('none')

      await userEvent.click($editable)
      await expect.element($editable).toHaveFocus()
      await expect.poll(() => getComputedStyle(actions()!).display).toBe('flex')
      expect(getComputedStyle(root()!).boxShadow).not.toBe('none')

      await userEvent.click(page.getByText('elsewhere'))
      await expect.poll(() => getComputedStyle(actions()!).display).toBe('none')
    })

    it('always shows its actions and border when it does not expand on focus', async () => {
      void render(<InputHarness expandOnFocus={false} />)
      await expect.element(page.getByTestId('comment-input-editable')).toBeVisible()

      expect(root()?.getAttribute('data-expand-on-focus')).toBe('false')
      expect(getComputedStyle(actions()!).display).toBe('flex')
      expect(getComputedStyle(root()!).boxShadow).not.toBe('none')
    })
  })
})
