import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {CommentsAvatar} from '../CommentsAvatar'

describe('CommentsAvatar', () => {
  it('draws no ring around the avatar', async () => {
    await render(
      <TestWrapper schemaTypes={[]}>
        <CommentsAvatar user={{id: 'user-1', displayName: 'Ada Lovelace'}} />
      </TestWrapper>,
    )

    await expect
      .poll(() => document.querySelectorAll('circle[data-ring], circle[data-inner]').length)
      .toBeGreaterThan(0)
    for (const circle of document.querySelectorAll('circle[data-ring], circle[data-inner]')) {
      expect(getComputedStyle(circle).stroke).toMatch(/^(transparent|rgba\(0, 0, 0, 0\))$/)
    }
  })
})
