import {
  type AutoScrollOptions,
  closestCenter,
  DndContext,
  type DragEndEvent,
  type DragStartEvent,
  KeyboardSensor,
  PointerSensor,
  type SensorOptions,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {restrictToHorizontalAxis, restrictToVerticalAxis} from '@dnd-kit/modifiers'
import {
  horizontalListSortingStrategy,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import {CSS} from '@dnd-kit/utilities'
import * as stylex from '@stylexjs/stylex'
import {
  type ComponentProps,
  type DOMAttributes,
  memo,
  type ReactNode,
  useCallback,
  useMemo,
  useRef,
  type RefAttributes,
} from 'react'
import {
  ArrayItemRootElementContext,
  SortableItemHandleContext,
  type SortableItemHandleContextValue,
  SortableItemIdContext,
} from 'sanity/_singletons'

import {Box, type BoxProps, Grid} from '../../../../../kit'
import {restrictToParentElementWithMargins} from './dndkit-modifier/restrictToParentElementWithMargins'
import {movingItemMarker} from './list.stylex'

export const MOVING_ITEM_CLASS_NAME = 'moving'

const MOVING_ITEM_MARKER = stylex.props(movingItemMarker).className

const styles = stylex.create({
  moving: {
    zIndex: 10000,
    // prevents hover-effects etc on the dragged element
    pointerEvents: 'none',
  },
})

function ListItem(props: BoxProps & {$moving?: boolean} & RefAttributes<HTMLDivElement>) {
  const {$moving, className, xstyle, ...rest} = props

  return (
    <Box
      {...rest}
      className={$moving ? [MOVING_ITEM_MARKER, className].filter(Boolean).join(' ') : className}
      xstyle={[$moving && styles.moving, xstyle]}
    />
  )
}

const AUTO_SCROLL_OPTIONS: AutoScrollOptions = {
  threshold: {
    x: 0,
    y: 0.02,
  },
}
const SENSOR_OPTIONS: SensorOptions = {
  coordinateGetter: sortableKeyboardCoordinates,
}

const TRANSITION = {
  duration: 200,
  easing: 'ease',
}

type Axis = 'x' | 'y'

function restrictToAxis(axis: Axis) {
  return axis === 'x' ? restrictToHorizontalAxis : restrictToVerticalAxis
}
function sortingStrategy(axis: Axis) {
  return axis === 'x' ? horizontalListSortingStrategy : verticalListSortingStrategy
}

const SortableList = memo(function SortableList(props: ListProps) {
  const {items, axis, onItemMove, onItemMoveStart, onItemMoveEnd, children, ...rest} = props

  const sensors = useSensors(useSensor(PointerSensor), useSensor(KeyboardSensor, SENSOR_OPTIONS))

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const {active, over} = event

      // A drag can end without a drop target, which leaves nothing to move the item next to
      if (over && active.id !== over.id) {
        onItemMove?.({
          fromIndex: active.data.current?.sortable?.index,
          toIndex: over.data.current?.sortable?.index,
        })
      }

      onItemMoveEnd?.()
    },
    [onItemMove, onItemMoveEnd],
  )
  const modifiers = useMemo(
    () => [restrictToParentElementWithMargins({y: 4}), ...(axis ? [restrictToAxis(axis)] : [])],
    [axis],
  )

  return (
    <DndContext
      sensors={sensors}
      autoScroll={AUTO_SCROLL_OPTIONS}
      modifiers={modifiers}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
      onDragStart={onItemMoveStart}
    >
      <SortableContext items={items} strategy={axis ? sortingStrategy(axis) : undefined}>
        <Grid {...rest}>{children}</Grid>
      </SortableContext>
    </DndContext>
  )
})

function SortableListItem(props: ItemProps & RefAttributes<HTMLDivElement>) {
  const {ref, id, children, disableTransition} = props
  const {attributes, listeners, setActivatorNodeRef, setNodeRef, transform, transition, active} =
    useSortable({
      id,
      transition: disableTransition ? null : TRANSITION,
    })

  const handle = useMemo<SortableItemHandleContextValue>(
    () => ({
      attributes,
      // dnd-kit types its listeners as `Record<string, Function>`, they are DOM event handlers
      listeners: listeners as DOMAttributes<HTMLElement> | undefined,
      setActivatorNodeRef,
    }),
    [attributes, listeners, setActivatorNodeRef],
  )

  const isActive = id === active?.id

  const style = useMemo(
    () =>
      ({
        transform: CSS.Translate.toString(transform),
        transition,
        pointerEvents: active ? 'none' : undefined,
      }) as const,
    [transform, transition, active],
  )

  // This sets the ref on the component for both sorting and for virtualizer
  const setRef = useCallback(
    (node: HTMLDivElement | null) => {
      setNodeRef(node)
      if (typeof ref === 'function') {
        ref(node)
      } else if (ref) {
        ref.current = node
      }
    },
    [ref, setNodeRef],
  )

  return (
    <ListItem
      ref={setRef}
      style={style}
      $moving={isActive}
      className={isActive ? MOVING_ITEM_CLASS_NAME : ''}
      data-index={props['data-index']}
    >
      <SortableItemHandleContext.Provider value={handle}>
        {children}
      </SortableItemHandleContext.Provider>
    </ListItem>
  )
}

interface ListProps extends ComponentProps<typeof Grid> {
  sortable?: boolean
  axis?: Axis
  items: string[]
  onItemMove?: (event: {fromIndex: number; toIndex: number}) => void
  onItemMoveStart?: (event: DragStartEvent) => void
  onItemMoveEnd?: () => void
  children?: ReactNode
}

export function List(props: ListProps) {
  const {axis, items, onItemMove, onItemMoveEnd, onItemMoveStart, sortable, ...rest} = props

  // Note: this is here to make SortableList API compatible with onItemMove
  const handleSortEnd = useCallback(
    (event: {fromIndex: number; toIndex: number}) => {
      onItemMove?.(event)
    },
    [onItemMove],
  )

  return sortable ? (
    <SortableList
      axis={axis}
      items={items}
      onItemMove={handleSortEnd}
      onItemMoveStart={onItemMoveStart}
      onItemMoveEnd={onItemMoveEnd}
      {...rest}
    />
  ) : (
    <Grid {...rest} />
  )
}

interface ItemProps {
  'id': string

  // false positive:
  'sortable'?: boolean
  'disableTransition'?: boolean
  'children'?: ReactNode
  'data-index'?: number
}

export function Item(props: ItemProps & BoxProps & RefAttributes<HTMLDivElement>) {
  const {ref, sortable, disableTransition, ...rest} = props

  // Tracks the item's root element so descendant inputs (e.g. reference inputs)
  // can treat clicks anywhere within the item as "inside" when handling outside
  // clicks — including UI rendered by custom item/input components around the
  // default input.
  const rootElementRef = useRef<HTMLDivElement | null>(null)
  const setRootRef = useCallback(
    (node: HTMLDivElement | null) => {
      rootElementRef.current = node
      if (typeof ref === 'function') {
        ref(node)
      } else if (ref) {
        ref.current = node
      }
    },
    [ref],
  )

  return (
    <SortableItemIdContext.Provider value={props.id}>
      <ArrayItemRootElementContext.Provider value={rootElementRef}>
        {sortable ? (
          <SortableListItem ref={setRootRef} disableTransition={disableTransition} {...rest} />
        ) : (
          <ListItem ref={setRootRef} {...rest} />
        )}
      </ArrayItemRootElementContext.Provider>
    </SortableItemIdContext.Provider>
  )
}
