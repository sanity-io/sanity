import {configure} from '@chromatic-com/vitest'
import * as stylex from '@stylexjs/stylex'
import {describe, expect, test} from 'vitest'
import {render} from 'vitest-browser-react'
import {page} from 'vitest/browser'

import {TestWrapper} from '../../../test/browser/TestWrapper'
import {Dialog} from '../dialog/Dialog'

const x = stylex.create({
  narrow: {maxWidth: 321, width: 321},
})

describe('xstyle on ui-components wrappers', () => {
  test('Dialog: xstyle overrides the width the kit gives it', async () => {
    configure({disableAutoSnapshot: true})

    await render(
      <TestWrapper schemaTypes={[]}>
        <Dialog header="Narrow" id="narrow-dialog" width={2} xstyle={x.narrow}>
          Content
        </Dialog>
      </TestWrapper>,
    )

    const dialog = page.getByRole('dialog')
    await expect.element(dialog).toBeVisible()
    await expect.poll(() => dialog.element().getBoundingClientRect().width).toBe(321)
  })
})
