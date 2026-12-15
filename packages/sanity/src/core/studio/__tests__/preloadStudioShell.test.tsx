import {render} from '@testing-library/react'
import {describe, expect, test, vi} from 'vitest'

import {LazyDialog} from '../../../ui-components/dialog/LazyDialog'
import {preloadLazyTooltip} from '../../../ui-components/tooltip/LazyTooltip'
import {PreloadStudioShell} from '../preloadStudioShell'

vi.mock('../StudioLayoutComponent.lazy', () => ({default: () => null}))
vi.mock('../components/navbar/StudioNavbar.lazy', () => ({default: () => null}))
vi.mock('../../../ui-components/tooltip/LazyTooltip', () => ({
  preloadLazyTooltip: vi.fn(() => Promise.resolve()),
}))
vi.mock('../../../ui-components/dialog/LazyDialog', () => ({
  LazyDialog: {preload: vi.fn(() => Promise.resolve())},
}))

describe('PreloadStudioShell', () => {
  test('warms the tooltip and dialog chunks that the sign-in graph leaves out', () => {
    render(<PreloadStudioShell />)

    expect(preloadLazyTooltip).toHaveBeenCalledTimes(1)
    expect(LazyDialog.preload).toHaveBeenCalledTimes(1)
  })
})
