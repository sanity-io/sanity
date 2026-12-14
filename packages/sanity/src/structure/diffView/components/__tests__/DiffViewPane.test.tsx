import {render, screen, waitFor} from '@testing-library/react'
import {useLayoutEffect} from 'react'
import {Subject} from 'rxjs'
import {describe, expect, it, vi} from 'vitest'

import {createTestProvider} from '../../../../../test/testUtils/TestProvider'
import {type PathSyncState} from '../../types/pathSyncChannel'
import {DiffViewPane} from '../DiffViewPane'

const portalBoundaryCapture = vi.hoisted(() => ({current: null as HTMLElement | null}))

// Replace the document layout (and with it the whole form) with a probe that reads the boundary
// the pane declares for popovers rendered through its portal. The layout is resolved through
// useMiddlewareComponents, which core imports relatively, so that source module is mocked.
vi.mock('../../../../core/config/components/useMiddlewareComponents', async () => {
  const {usePortalBoundary} =
    await import('../../../../core/components/portalBoundary/usePortalBoundary')
  function Probe() {
    const boundary = usePortalBoundary()
    useLayoutEffect(() => {
      portalBoundaryCapture.current = boundary
    }, [boundary])
    return <div data-testid="diff-view-form" />
  }
  return {useMiddlewareComponents: () => Probe}
})

describe('DiffViewPane portal boundary', () => {
  it('declares the pane as the boundary for popovers portaled into it', async () => {
    const wrapper = await createTestProvider()
    render(
      <DiffViewPane
        role="next"
        documentType="author"
        documentId="doc-1"
        scrollElement={null}
        syncChannel={new Subject<PathSyncState>()}
        compareDocument={{type: 'author', id: 'drafts.doc-1'}}
      />,
      {wrapper},
    )

    // The pane's portal target is a direct child of the pane layout that is also its boundary.
    const pane = screen.getByTestId('diffView-document-panel-portal').parentElement
    await waitFor(() => {
      expect(portalBoundaryCapture.current).toBe(pane)
    })
  })
})

describe('DiffViewPane with Variants off', () => {
  async function renderPane(variantsEnabled: boolean) {
    const wrapper = await createTestProvider({
      config: variantsEnabled ? {beta: {variants: {enabled: true}}} : undefined,
    })
    render(
      <DiffViewPane
        role="next"
        documentType="author"
        documentId="doc-1"
        scrollElement={null}
        syncChannel={new Subject<PathSyncState>()}
        compareDocument={{type: 'author', id: 'drafts.doc-1'}}
      />,
      {wrapper},
    )
    const pane = screen.getByTestId('diffView-document-panel-portal').parentElement
    return pane
  }

  it("keeps main's pane, without the read-only styling", async () => {
    const pane = await renderPane(false)
    expect(pane).not.toHaveAttribute('data-diff-view-read-only')
    expect(pane?.querySelector('style')).toBeNull()
  })

  it('styles the pane read-only with Variants on', async () => {
    const pane = await renderPane(true)
    expect(pane).toHaveAttribute('data-diff-view-read-only')
    expect(pane?.querySelector('style')?.textContent).toContain('[data-diff-view-read-only]')
  })
})
