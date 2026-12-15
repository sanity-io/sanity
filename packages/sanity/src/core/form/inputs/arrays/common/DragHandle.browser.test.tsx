import {DndContext} from '@dnd-kit/core'
import {SortableContext} from '@dnd-kit/sortable'
import {SortableItemIdContext} from 'sanity/_singletons'
import {describe, expect, it, vi} from 'vitest'
import {render} from 'vitest-browser-react'
import {page} from 'vitest/browser'

import {KitProvider} from '../../../../../ui-kit'
import {DragHandle} from './DragHandle'

vi.mock('../../../../i18n/hooks/useTranslation', () => ({
  useTranslation: () => ({t: (key: string) => key}),
}))

async function renderDragHandle(props: Partial<React.ComponentProps<typeof DragHandle>> = {}) {
  const id = 'item-1'
  await render(
    <KitProvider>
      <DndContext>
        <SortableContext items={[id]}>
          <SortableItemIdContext.Provider value={id}>
            <DragHandle readOnly={false} {...props} />
          </SortableItemIdContext.Provider>
        </SortableContext>
      </DndContext>
    </KitProvider>,
  )
  return page.getByRole('button').element()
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
  it('renders with touch-action: none so PointerSensor can receive touch input', async () => {
    const button = await renderDragHandle()
    expect(getComputedStyle(button).touchAction).toBe('none')
  })

  it('keeps touch-action: auto when readOnly', async () => {
    // The handle is non-interactive when readOnly, so native scrolling should
    // remain enabled when a touch gesture starts on the handle area.
    const button = await renderDragHandle({readOnly: true})
    expect(getComputedStyle(button).touchAction).toBe('auto')
  })
})
