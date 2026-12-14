import {DndContext} from '@dnd-kit/core'
import {SortableContext} from '@dnd-kit/sortable'
import {SortableItemIdContext} from 'sanity/_singletons'
import {describe, expect, test} from 'vitest'
import {render} from 'vitest-browser-react'
import {page} from 'vitest/browser'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {DragHandle} from './DragHandle'

function DragHandleHarness(props: Partial<React.ComponentProps<typeof DragHandle>>) {
  const id = 'item-1'
  return (
    <TestWrapper schemaTypes={[]}>
      <DndContext>
        <SortableContext items={[id]}>
          <SortableItemIdContext.Provider value={id}>
            <DragHandle readOnly={false} {...props} />
          </SortableItemIdContext.Provider>
        </SortableContext>
      </DndContext>
    </TestWrapper>
  )
}

describe('DragHandle', () => {
  // Regression for https://github.com/sanity-io/sanity/issues/12931
  //
  // @dnd-kit's PointerSensor (configured in ./list.tsx) relies on native
  // pointer events. On touch devices, the browser's default touch action
  // (scrolling) wins over the sensor unless the draggable element opts out
  // via 'touch-action: none'. Without it, pressing the drag handle on mobile
  // scrolls the page instead of starting the drag, and array items can't be
  // reordered.
  //
  // dnd-kit docs:
  // https://docs.dndkit.com/api-documentation/sensors/pointer#recommendations
  test('renders with touch-action: none so PointerSensor can receive touch input', async () => {
    await render(<DragHandleHarness />)

    // The handle's label loads with the studio's i18n, so it can mount after the render settles
    await expect.element(page.getByRole('button')).toBeVisible()
    const handle = page.getByRole('button').element()
    expect(getComputedStyle(handle).touchAction).toBe('none')
    expect(getComputedStyle(handle).cursor).toBe('ns-resize')
  })

  test('uses a move cursor in a grid', async () => {
    await render(<DragHandleHarness $grid />)

    await expect.element(page.getByRole('button')).toBeVisible()
    expect(getComputedStyle(page.getByRole('button').element()).cursor).toBe('move')
  })

  test('keeps touch-action: auto when readOnly', async () => {
    // The handle is non-interactive when readOnly, so native scrolling should
    // remain enabled when a touch gesture starts on the handle area.
    await render(<DragHandleHarness readOnly />)

    await expect.element(page.getByRole('button')).toBeVisible()
    expect(getComputedStyle(page.getByRole('button').element()).touchAction).toBe('auto')
  })
})
