import {Portal as LegacyPortal} from '@sanity/ui'
import {describe, expect, test, vi} from 'vitest'
import {render} from 'vitest-browser-react'
import {page} from 'vitest/browser'

import {Dialog} from '..'

// These check the bridge to `@sanity/ui` v4 (`legacyBridge.tsx`, `overlays/legacyPortal.tsx`) and go
// with it.
describe('legacy bridge', () => {
  test('a legacy @sanity/ui Portal inside a kit Dialog stays interactive', async () => {
    const onClick = vi.fn()
    await render(
      <Dialog header="Dialog" id="dialog" onClose={() => {}}>
        <LegacyPortal>
          <button onClick={onClick} type="button">
            Legacy portal button
          </button>
        </LegacyPortal>
      </Dialog>,
    )
    await page.getByRole('button', {name: 'Legacy portal button'}).click({timeout: 3000})
    expect(onClick).toHaveBeenCalledTimes(1)
  })
})
