import * as stylex from '@stylexjs/stylex'
import {type StyleXStyles} from '@stylexjs/stylex'
import {
  type ElementType,
  type HTMLProps,
  type ReactNode,
  type Ref,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react'

import {themeValues} from '../hooks/theme.values'
import {sx} from '../sx'

const styles = stylex.create({
  root: {position: 'relative'},
  item: {position: 'absolute', left: 0, right: 0},
})

/** What `VirtualList` reports to `onChange` when its window or the scroll position change. */
export interface VirtualListChangeOpts {
  fromIndex: number
  gap: number
  itemHeight: number
  scrollHeight: number
  scrollTop: number
  toIndex: number
}

export interface VirtualListProps<Item = unknown> extends Omit<
  HTMLProps<HTMLDivElement>,
  'as' | 'children' | 'onChange' | 'ref'
> {
  /** StyleX styles from the caller, applied last. */
  xstyle?: StyleXStyles
  as?: ElementType
  /** An index into the theme's space scale */
  gap?: number
  getItemKey?: (item: Item, index: number) => string | number
  items?: Item[]
  onChange?: (opts: VirtualListChangeOpts) => void
  ref?: Ref<HTMLDivElement | null>
  renderItem?: (item: Item) => ReactNode
}

function isScrollable(element: Element): boolean {
  const {overflow, overflowX, overflowY} = getComputedStyle(element)
  return /auto|scroll/.test(`${overflow}${overflowY}${overflowX}`)
}

function findScrollable(start: ParentNode | null): HTMLElement | null {
  let node = start
  while (node && !(node instanceof HTMLElement && isScrollable(node))) node = node.parentNode
  return node instanceof HTMLElement ? node : null
}

/**
 * A list that renders only the rows in view, for a long list of rows of the same height. As v4's
 * `VirtualList` it measures the first row, positions every row by its index, and follows the scroll
 * of the nearest scrollable ancestor, or the window.
 */
export function VirtualList<Item>(props: VirtualListProps<Item>) {
  const {
    as: Element = 'div',
    className,
    gap = 0,
    getItemKey,
    items = [],
    onChange,
    ref: forwardedRef,
    renderItem,
    style,
    xstyle,
    ...rest
  } = props
  const space = themeValues.space[gap] ?? 0
  const ref = useRef<HTMLDivElement | null>(null)
  const wrapperRef = useRef<HTMLDivElement | null>(null)
  const [scrollTop, setScrollTop] = useState(0)
  const [scrollHeight, setScrollHeight] = useState(0)
  const [itemHeight, setItemHeight] = useState(-1)

  useImperativeHandle(forwardedRef, () => ref.current as HTMLDivElement)

  const hasItems = items.length > 0

  // The rows change height only when the renderer does, so the first row is measured then, and when
  // the first row appears in a list that mounted empty
  useEffect(() => {
    const first = wrapperRef.current?.firstChild
    if (first instanceof HTMLElement) setItemHeight(first.offsetHeight)
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- measures again when the row renderer changes or the first row appears
  }, [renderItem, hasItems])

  useEffect(() => {
    if (!ref.current) return undefined
    const scrollElement = findScrollable(ref.current.parentNode)
    if (scrollElement) {
      const handleScroll = () => setScrollTop(scrollElement.scrollTop)
      scrollElement.addEventListener('scroll', handleScroll, {passive: true})
      const observer = new ResizeObserver((entries) => {
        setScrollHeight(entries[0].contentRect.height)
      })
      observer.observe(scrollElement)
      handleScroll()
      return () => {
        scrollElement.removeEventListener('scroll', handleScroll)
        observer.disconnect()
      }
    }

    const handleScroll = () => setScrollTop(window.scrollY)
    const handleResize = () => setScrollHeight(window.innerHeight)
    window.addEventListener('scroll', handleScroll, {passive: true})
    window.addEventListener('resize', handleResize)
    handleResize()
    handleScroll()
    return () => {
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', handleResize)
    }
  }, [])

  const length = items.length
  const height = itemHeight ? length * (itemHeight + space) - space : 0
  const fromIndex = height ? Math.max(Math.floor((scrollTop / height) * length) - 2, 0) : 0
  const toIndex = height ? Math.ceil(((scrollTop + scrollHeight) / height) * length) + 1 : 0

  useEffect(() => {
    onChange?.({fromIndex, gap: space, itemHeight, scrollHeight, scrollTop, toIndex})
  }, [fromIndex, itemHeight, onChange, scrollHeight, scrollTop, space, toIndex])

  let children: ReactNode = null
  if (renderItem && length > 0) {
    if (itemHeight === -1) {
      // The first row measures the height of the others
      children = (
        <div key={0} {...sx(styles.item)}>
          {renderItem(items[0])}
        </div>
      )
    } else {
      children = items.slice(fromIndex, toIndex).map((item, offset) => {
        const index = fromIndex + offset
        return (
          <div
            key={getItemKey ? getItemKey(item, index) : index}
            {...sx(styles.item, undefined, {top: index * (itemHeight + space)})}
          >
            {renderItem(item)}
          </div>
        )
      })
    }
  }

  return (
    <Element
      data-ui="VirtualList"
      {...rest}
      ref={ref}
      {...sx([styles.root, xstyle], className, style)}
    >
      <div ref={wrapperRef} style={{height}}>
        {children}
      </div>
    </Element>
  )
}
