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
import {media, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {
  type CSSProperties,
  type DOMAttributes,
  type HTMLAttributes,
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

import {SPACE_VARS} from '../../../../astryx/card/responsive'
import {restrictToParentElementWithMargins} from './dndkit-modifier/restrictToParentElementWithMargins'

export const MOVING_ITEM_CLASS_NAME = 'moving'

const styles = stylex.create({
  grid: {
    display: 'grid',
  },
  // One custom property per breakpoint, set inline by `ListGrid`
  columns: {
    gridTemplateColumns: {
      default: 'var(--array-list-columns-0)',
      [media.media0]: 'var(--array-list-columns-1)',
      [media.media1]: 'var(--array-list-columns-2)',
      [media.media2]: 'var(--array-list-columns-3)',
      [media.media3]: 'var(--array-list-columns-4)',
      [media.media4]: 'var(--array-list-columns-5)',
      [media.media5]: 'var(--array-list-columns-6)',
    },
  },
  gap: (value: string) => ({gap: value}),
  margin: (value: string) => ({margin: value}),
  padding: (value: string) => ({padding: value}),
  paddingY: (value: string) => ({paddingBlock: value}),
  item: {
    boxSizing: 'border-box',
  },
  // The dragged item lifts, and the layouts inside it read these (they used to match `.moving`)
  moving: {
    '--array-item-moving-shadow': semantic['--sanity-elevation-3'],
    '--array-item-moving-border': semantic['--sanity-color-shadow-umbra'],
    'zIndex': 10000,
    // prevents hover-effects etc on the dragged element
    'pointerEvents': 'none',
  },
})

/** A value for each breakpoint, from the smallest up. An entry the list does not reach repeats the last. */
const COLUMN_BREAKPOINTS = 7

interface ListGridProps extends HTMLAttributes<HTMLDivElement> {
  /** A `@sanity/ui` 4 spacing index. */
  gap?: number
  /** One value, or one for each breakpoint from the smallest up. */
  gridTemplateColumns?: string | string[]
  margin?: number
  padding?: number
  paddingY?: number
}

function ListGrid(props: ListGridProps) {
  const {gap, gridTemplateColumns, margin, padding, paddingY, style, ...rest} = props
  const columns =
    gridTemplateColumns === undefined
      ? []
      : [gridTemplateColumns].flat().slice(0, COLUMN_BREAKPOINTS)
  const columnVars: Record<string, string> = {}
  for (let index = 0; index < COLUMN_BREAKPOINTS && columns.length > 0; index++) {
    columnVars[`--array-list-columns-${index}`] = columns[Math.min(index, columns.length - 1)]
  }

  const {className, style: styleXStyle} = stylex.props(
    styles.grid,
    gap !== undefined && styles.gap(SPACE_VARS[gap]),
    margin !== undefined && styles.margin(SPACE_VARS[margin]),
    padding !== undefined && styles.padding(SPACE_VARS[padding]),
    paddingY !== undefined && styles.paddingY(SPACE_VARS[paddingY]),
    columns.length > 0 && styles.columns,
  )

  return (
    <div
      data-ui="Grid"
      {...rest}
      className={[className, rest.className].filter(Boolean).join(' ')}
      style={{...styleXStyle, ...(columnVars as CSSProperties), ...style}}
    />
  )
}

function ListItem(
  props: HTMLAttributes<HTMLDivElement> & RefAttributes<HTMLDivElement> & {moving?: boolean},
) {
  const {moving, className, style, ...rest} = props
  const {className: itemClassName, style: itemStyle} = stylex.props(
    styles.item,
    moving && styles.moving,
  )

  return (
    <div
      {...rest}
      className={[itemClassName, className].filter(Boolean).join(' ')}
      style={{...itemStyle, ...style}}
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
        <ListGrid {...rest}>{children}</ListGrid>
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
      moving={isActive}
      className={isActive ? MOVING_ITEM_CLASS_NAME : ''}
      data-index={props['data-index']}
    >
      <SortableItemHandleContext.Provider value={handle}>
        {children}
      </SortableItemHandleContext.Provider>
    </ListItem>
  )
}

interface ListProps extends Omit<ListGridProps, 'children'> {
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
    <ListGrid {...rest} />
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

export function Item(props: ItemProps & RefAttributes<HTMLDivElement>) {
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
