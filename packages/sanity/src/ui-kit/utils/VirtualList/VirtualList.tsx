import {clsx} from 'clsx'
import {
  type ComponentProps,
  type CSSProperties,
  type ElementType,
  type ReactNode,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react'

import {kitScales} from '../../theme/tokens'
import {isScrollable} from '../scrollable'
import {virtualList, virtualListItem} from './VirtualList.css'

/**
 * @public
 */
export interface VirtualListChangeOpts {
  fromIndex: number
  gap: number
  itemHeight: number
  scrollHeight: number
  scrollTop: number
  toIndex: number
}

/**
 * @public
 */
export interface VirtualListProps<Item = any> extends Omit<
  ComponentProps<'div'>,
  'as' | 'children' | 'onChange'
> {
  as?: ElementType
  /** The 0-9 space step between items. */
  gap?: number
  getItemKey?: (item: Item, itemIndex: number) => string
  items?: Item[]
  onChange?: (opts: VirtualListChangeOpts) => void
  renderItem?: (item: Item) => ReactNode
}

function findScrollable(parentNode: ParentNode | null): ParentNode | null {
  let scrollEl = parentNode
  while (scrollEl && !isScrollable(scrollEl)) scrollEl = scrollEl.parentNode
  return scrollEl
}

/**
 * Renders only the items near the viewport of the nearest scrollable ancestor (the window when
 * there is none), assuming every item is as tall as the first one.
 *
 * @public
 */
export function VirtualList<Item = any>(props: VirtualListProps<Item>) {
  const {
    as: Component = 'div',
    className,
    gap = 0,
    getItemKey,
    items = [],
    onChange,
    ref: forwardedRef,
    renderItem,
    ...restProps
  } = props

  const ref = useRef<HTMLDivElement | null>(null)
  const wrapperRef = useRef<HTMLDivElement | null>(null)
  const [scrollTop, setScrollTop] = useState(0)
  const [scrollHeight, setScrollHeight] = useState(0)
  const [itemHeight, setItemHeight] = useState(-1)
  const space = kitScales.space[gap]

  useImperativeHandle(forwardedRef, () => ref.current!, [])

  // Measure the first rendered item whenever `renderItem` changes
  useEffect(() => {
    if (!renderItem || !wrapperRef.current) return
    const firstElement = wrapperRef.current.firstChild
    if (firstElement instanceof HTMLElement) setItemHeight(firstElement.offsetHeight)
  }, [renderItem])

  useEffect(() => {
    if (!ref.current) return undefined

    const scrollEl = findScrollable(ref.current.parentNode)
    if (scrollEl) {
      if (!(scrollEl instanceof HTMLElement)) return undefined

      const handleScroll = () => setScrollTop(scrollEl.scrollTop)
      scrollEl.addEventListener('scroll', handleScroll, {passive: true})
      const ro = new ResizeObserver((entries) => setScrollHeight(entries[0].contentRect.height))
      ro.observe(scrollEl)
      handleScroll()
      return () => {
        scrollEl.removeEventListener('scroll', handleScroll)
        ro.unobserve(scrollEl)
        ro.disconnect()
      }
    }

    const handleScroll = () => setScrollTop(window.scrollY)
    const handleResize = () => setScrollHeight(window.innerHeight)
    window.addEventListener('scroll', handleScroll, {passive: true})
    window.addEventListener('resize', handleResize)
    setScrollHeight(window.innerHeight)
    handleScroll()
    return () => {
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', handleResize)
    }
  }, [])

  const len = items.length
  const height = itemHeight ? len * (itemHeight + space) - space : 0
  const fromIndex = height ? Math.max(Math.floor((scrollTop / height) * len) - 2, 0) : 0
  const toIndex = height ? Math.ceil(((scrollTop + scrollHeight) / height) * len) + 1 : 0

  useEffect(() => {
    onChange?.({fromIndex, gap: space, itemHeight, scrollHeight, scrollTop, toIndex})
  }, [fromIndex, itemHeight, onChange, scrollHeight, scrollTop, space, toIndex])

  let children: ReactNode = null
  if (renderItem && items.length > 0) {
    if (itemHeight === -1) {
      // The first item is rendered alone to learn the item height
      children = [
        <div className={virtualListItem} key={0}>
          {renderItem(items[0])}
        </div>,
      ]
    } else {
      children = items.slice(fromIndex, toIndex).map((item, _itemIndex) => {
        const itemIndex = fromIndex + _itemIndex
        const key = getItemKey ? getItemKey(item, itemIndex) : itemIndex
        const style: CSSProperties = {top: itemIndex * (itemHeight + space)}
        return (
          <div className={virtualListItem} key={key} style={style}>
            {renderItem(item)}
          </div>
        )
      })
    }
  }

  const wrapperStyle: CSSProperties = {height}

  return (
    <Component
      data-ui="VirtualList"
      ref={ref}
      {...restProps}
      className={clsx(virtualList, className)}
    >
      <div ref={wrapperRef} style={wrapperStyle}>
        {children}
      </div>
    </Component>
  )
}
