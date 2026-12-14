import {type DragStartEvent} from '@dnd-kit/core'
import {Box, type Radius, type Space} from '@sanity/ui'
import {
  defaultRangeExtractor,
  elementScroll,
  type Range,
  useVirtualizer,
  type VirtualizerOptions,
} from '@tanstack/react-virtual'
import {useCallback, useLayoutEffect, useRef, useState} from 'react'

import {type CardTone, toneProps} from '../../../../../../ui-components/tones/tones'
import {ArrayOfObjectsItem} from '../../../../members/array/items/ArrayOfObjectsItem'
import {type ArrayOfObjectsInputProps} from '../../../../types/inputProps'
import {type ObjectItem} from '../../../../types/itemProps'
import {Item, List} from '../../common/list'
import {ErrorItem} from './ErrorItem'
import {useVirtualizerScrollInstance} from './useVirtualizerScrollInstance'

/** The pixel values of the `--sui-space-N` steps, for the virtualizer's geometry. */
const SPACE = [0, 4, 8, 12, 20, 32, 52, 84, 136, 220] as const

interface VirtualizedArrayListProps<Item extends ObjectItem> {
  members: ArrayOfObjectsInputProps<Item>['members']
  memberKeys: string[]
  activeDragItemIndex: number | null
  focusPathKey: string | number | undefined
  onItemMove: ArrayOfObjectsInputProps<Item>['onItemMove']
  onItemMoveStart: (event: DragStartEvent) => void
  onItemMoveEnd: () => void
  sortable: boolean
  readOnly?: boolean
  onItemRemove: (key: string) => void
  renderAnnotation: ArrayOfObjectsInputProps<Item>['renderAnnotation']
  renderBlock: ArrayOfObjectsInputProps<Item>['renderBlock']
  renderField: ArrayOfObjectsInputProps<Item>['renderField']
  renderInlineBlock: ArrayOfObjectsInputProps<Item>['renderInlineBlock']
  renderInput: ArrayOfObjectsInputProps<Item>['renderInput']
  renderItem: ArrayOfObjectsInputProps<Item>['renderItem']
  renderPreview: ArrayOfObjectsInputProps<Item>['renderPreview']
  listGridGap: Space
  paddingY: Space
  radius: Radius
  tone?: CardTone
}

/**
 * Virtualized array list component. This component must be conditionally rendered
 * to avoid virtualizer initialization issues when inside hidden containers.
 */
export function VirtualizedArrayList<Item extends ObjectItem>(
  props: VirtualizedArrayListProps<Item>,
) {
  const {
    members,
    memberKeys,
    activeDragItemIndex,
    focusPathKey,
    onItemMove,
    onItemMoveStart,
    onItemMoveEnd,
    sortable,
    readOnly,
    onItemRemove,
    renderAnnotation,
    renderBlock,
    renderField,
    renderInlineBlock,
    renderInput,
    renderItem,
    renderPreview,
    listGridGap,
    paddingY,
    radius,
    tone,
  } = props

  const {scrollElement, containerElement} = useVirtualizerScrollInstance()
  const parentRef = useRef<HTMLDivElement>(null)

  const [resolvedScrollElement, setResolvedScrollElement] = useState<HTMLElement | null>(
    scrollElement,
  )

  useLayoutEffect(() => {
    const el = parentRef.current
    if (!scrollElement || !el || scrollElement.contains(el)) {
      setResolvedScrollElement(scrollElement)
      return
    }

    let ancestor: HTMLElement | null = el.parentElement
    while (ancestor) {
      if (ancestor.scrollHeight > ancestor.clientHeight) break
      ancestor = ancestor.parentElement
    }

    setResolvedScrollElement(ancestor || scrollElement)
  }, [scrollElement, members.length])

  /**
   * This is a custom range extractor that adds the activeDragItemIndex and focusedItem to the range
   * so that the item is always rendered and it can perform it's own actions
   * Note: When adding an index make sure the range includes all index or the scroll will jump
   */
  const rangeExtractor = useCallback(
    (range: Range) => {
      const newRange = {...range}

      // Update start and end indexes based on activeDragItemIndex
      if (activeDragItemIndex !== null) {
        newRange.startIndex = Math.min(range.startIndex, activeDragItemIndex)
        newRange.endIndex = Math.max(range.endIndex, activeDragItemIndex)
      }

      // Update start and end indexes based on focusPathKey
      if (focusPathKey) {
        const index = memberKeys.findIndex((key) => key === focusPathKey)
        if (index !== -1) {
          newRange.startIndex = Math.min(newRange.startIndex, index)
          newRange.endIndex = Math.max(newRange.endIndex, index)
        }
      }

      return defaultRangeExtractor(newRange)
    },
    [activeDragItemIndex, focusPathKey, memberKeys],
  )

  /**
   * It observes the scroll element and calls the callback function with the difference between the
   * scroll's scrollTop and the offsetTop of the parent element of the observed element.
   * it return an unsubscribe function that removes the event listener when called.
   */
  const observeElementOffset = useCallback<
    VirtualizerOptions<HTMLElement, Element>['observeElementOffset']
  >(
    (instance, callback) => {
      if (!instance.scrollElement) {
        return undefined
      }

      const scroll = instance.scrollElement

      // When rendered inside a portal, the context's containerElement is not
      // inside the resolved scroll ancestor.
      // Fall back to purely visual positions for the offset calculation.
      if (containerElement.current && !scroll.contains(containerElement.current)) {
        const handleScroll = (evt?: Event) => {
          const scrollTop = scroll.getBoundingClientRect().top
          const parentTop = parentRef.current?.getBoundingClientRect().top ?? 0
          callback(Math.floor(scrollTop - parentTop), Boolean(evt))
        }

        handleScroll()

        scroll.addEventListener('scroll', handleScroll, {
          capture: false,
          passive: true,
        })

        return () => {
          scroll.removeEventListener('scroll', handleScroll)
        }
      }

      const handleScroll = (evt?: Event) => {
        const containerElementTop = containerElement.current?.getBoundingClientRect().top ?? 0
        const parentElementTop = parentRef.current?.getBoundingClientRect().top ?? 0

        // This is used to calculate the offsetTop of the parent element
        // Instead of using the `offsetTop` which will use the nearest parent with `position: relative`
        // We pass a component that we have more control over to avoid issues when wrapped in custom component
        const itemOffset = Math.floor(parentElementTop - containerElementTop)

        callback(scroll.scrollTop - itemOffset, Boolean(evt))
      }

      handleScroll()

      instance.scrollElement.addEventListener('scroll', handleScroll, {
        capture: false,
        passive: true,
      })

      return () => {
        scroll.removeEventListener('scroll', handleScroll)
      }
    },
    [containerElement],
  )

  // This is the estimated size of an item in the list. The reason this is an estimate is because
  // custom components can have different dimensions and the library recalculate the size of the element
  const estimateSize = useCallback(() => 53, [])

  // oxlint-disable-next-line react/incompatible-library -- pre-existing violation, to be fixed in a follow-up
  const virtualizer = useVirtualizer({
    count: members.length,
    estimateSize,
    // Item offsets and the total size must include the gap the list renders between items, so the
    // list's geometry doesn't change with which items happen to be rendered
    gap: SPACE[listGridGap],
    getScrollElement: useCallback(() => resolvedScrollElement, [resolvedScrollElement]),
    observeElementOffset,
    rangeExtractor,
    getItemKey: useCallback((index: number) => memberKeys[index], [memberKeys]),
    scrollToFn: (offset, options, instance) => {
      // If the offset is the same as the current scroll offset, don't scroll
      // Offset gets set to 0 here https://github.com/TanStack/virtual/blob/beta/packages/virtual-core/src/index.ts#L211
      // which causes the scroll to top
      if (offset === instance.scrollOffset) {
        return
      }
      elementScroll(offset, options, instance)
    },
  })

  const items = virtualizer.getVirtualItems()

  return (
    <Box
      ref={parentRef}
      border
      {...toneProps(tone ?? 'default')}
      radius={radius}
      style={{
        boxSizing: 'border-box',
        height: `${virtualizer.getTotalSize() + SPACE[paddingY] * 2}px`,
        width: '100%',
        position: 'relative',
        // The virtualizer positions the rows itself. If the browser picks a row as its scroll
        // anchor, mounting and unmounting rows makes it adjust the scroll position, which changes
        // the rendered range again, and the two can keep correcting each other indefinitely.
        overflowAnchor: 'none',
      }}
    >
      <List
        axis="y"
        gap={listGridGap}
        paddingY={paddingY}
        items={memberKeys}
        onItemMove={onItemMove}
        onItemMoveStart={onItemMoveStart}
        onItemMoveEnd={onItemMoveEnd}
        sortable={sortable}
        style={{
          // This is not memoized since it changes on scroll so it will change anyways making memo useless
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          transform: items.length > 0 ? `translateY(${items[0].start}px)` : undefined,
        }}
      >
        {items.map((virtualRow) => {
          const member = members[virtualRow.index]
          return (
            <Item
              key={virtualRow.key}
              ref={virtualizer.measureElement}
              sortable={sortable}
              data-index={virtualRow.index}
              id={member.key}
            >
              {member.kind === 'item' && (
                <ArrayOfObjectsItem
                  member={member}
                  renderAnnotation={renderAnnotation}
                  renderBlock={renderBlock}
                  renderField={renderField}
                  renderInlineBlock={renderInlineBlock}
                  renderInput={renderInput}
                  renderItem={renderItem}
                  renderPreview={renderPreview}
                />
              )}
              {member.kind === 'error' && (
                <ErrorItem
                  readOnly={readOnly}
                  sortable={sortable}
                  member={member}
                  onRemove={() => onItemRemove(member.key)}
                />
              )}
            </Item>
          )
        })}
      </List>
    </Box>
  )
}
