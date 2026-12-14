import {HStack} from '@astryxdesign/core/HStack'
import {VStack} from '@astryxdesign/core/VStack'
import * as stylex from '@stylexjs/stylex'
import {
  Children,
  cloneElement,
  type CSSProperties,
  type ReactNode,
  useCallback,
  useMemo,
  useState,
  type RefAttributes,
} from 'react'

import {type MenuButtonProps} from '../../../ui-components/menuButton/MenuButton'
import {CollapseOverflowMenu} from '../collapseMenu/CollapseOverflowMenu'
import {type ObservedIntersection, ObserveElement} from '../collapseMenu/ObserveElement'
import {ContextMenuButton} from '../contextMenuButton/ContextMenuButton'

const styles = stylex.create({
  root: {
    // A flex item shrinks to the room it is given: the hidden row measures against that, not
    // against the width the tabs would take
    minWidth: 0,
    position: 'relative',
  },
  row: {
    flexBasis: '0%',
    flexGrow: 1,
  },
  gap: (value: string) => ({gap: value}),
  optionObserveElement: {
    flexShrink: 0,
    listStyle: 'none',
    opacity: 0,
    visibility: 'hidden',
    whiteSpace: 'nowrap',
  },
  hiddenRow: {
    height: '0.1px',
    // Cancels out the height above so the row takes up no layout space. Without it the
    // fraction rounds up and the navbar renders 51px high instead of 50px, out of
    // alignment with the Sanity dashboard UI around the studio
    marginTop: '-0.1px',
    opacity: 0,
    overflow: 'hidden',
    pointerEvents: 'none',
  },
  menuButtonPlaceholder: {
    display: 'flex',
    visibility: 'hidden',
  },
})

function _isReactElement(node: unknown): node is React.JSX.Element {
  return Boolean(node)
}

interface CollapseTabListProps {
  children: ReactNode
  /** The space between the children, as a theme space index. */
  gap?: number
  menuButtonProps?: Omit<MenuButtonProps, 'id' | 'menu' | 'button'> & {
    id?: string
    button?: React.JSX.Element
  }
  style?: CSSProperties
}

/**
 * Similar to `<CollapseMenu />` but instead of collapsing the inner items by removing the text
 * it shows the items that fit, and the rest are rendered in a menu.
 * @internal */
export function CollapseTabList(props: CollapseTabListProps & RefAttributes<HTMLDivElement>) {
  const {ref, children: childrenProp, gap, menuButtonProps, style, ...rest} = props
  const [rootEl, setRootEl] = useState<HTMLDivElement | null>(null)
  // Ignores the detach: when a child suspends (a lazy icon), the nearest boundary hides this
  // subtree and detaches its refs. Dropping the element would unmount the clones that suspended,
  // so the boundary would reveal the subtree, the ref would mount them again, and they would
  // suspend again, until "Maximum update depth exceeded". The element survives the hiding.
  const setRootRef = useCallback((element: HTMLDivElement | null) => {
    if (element) setRootEl(element)
  }, [])
  // Whether the measured clone of each child key currently fits in the hidden row,
  // or undefined for keys not measured yet. Entries for keys that have left
  // `children` linger here, so everything rendered must be derived through the
  // current `children` array.
  const [intersections, setIntersections] = useState<Record<string, boolean | undefined>>({})

  const children = useMemo(
    () => Children.toArray(childrenProp).filter(_isReactElement),
    [childrenProp],
  )

  // Nothing is shown until a measurement arrives for the current children, to
  // avoid flashing children that may not fit. The clones below report their
  // first measurement from a layout effect, so this is true before the first
  // paint. Derived from the current children rather than the map as a whole,
  // which retains entries for departed keys.
  const hasMeasured = children.some(
    (child) => child.key !== null && intersections[child.key] !== undefined,
  )

  /**
   * Partition of the current children: those measured as not fitting belong in
   * the overflow menu, the rest render inline. `hiddenChildren` is the single
   * source for the menu button and its options, so the menu button can never
   * render without menu items.
   */
  const {displayChildren, hiddenChildren} = useMemo(() => {
    const display: React.JSX.Element[] = []
    const hidden: React.JSX.Element[] = []
    for (const child of children) {
      if (child.key !== null && intersections[child.key] === false) {
        hidden.push(child)
      } else {
        display.push(child)
      }
    }
    return {displayChildren: display, hiddenChildren: hidden}
  }, [children, intersections])

  const intersectionOptions = useMemo(
    () => ({
      root: rootEl,
      threshold: 1,
      rootMargin: '1px',
    }),
    [rootEl],
  )

  const menuButton = useMemo(
    () => menuButtonProps?.button || <ContextMenuButton />,
    [menuButtonProps],
  )

  const handleIntersection = useCallback(
    (entry: ObservedIntersection, child: React.JSX.Element) => {
      const {key} = child
      if (key === null) return
      setIntersections((prev) =>
        prev[key] === entry.isIntersecting ? prev : {...prev, [key]: entry.isIntersecting},
      )
    },
    [],
  )

  return (
    <VStack ref={ref} {...rest} style={style} xstyle={styles.root}>
      <HStack
        justify="center"
        xstyle={[styles.row, gap !== undefined && styles.gap(`var(--sanity-space-${gap})`)]}
      >
        {hasMeasured ? displayChildren : null}
        {hiddenChildren.length > 0 ? (
          <CollapseOverflowMenu
            menuButton={menuButton}
            menuButtonProps={menuButtonProps}
            menuOptions={hiddenChildren}
          />
        ) : (
          // The hidden row below prepends a menu button clone before the child
          // clones, so children only measure as fitting when the container is at
          // least a menu button wider than the children themselves. Reserving
          // that footprint here keeps a content-sized container (the navbar's
          // wide-regime `auto` grid track) wide enough on its own, and makes the
          // swap with the real menu button layout-stable.
          <div
            {...stylex.props(styles.menuButtonPlaceholder)}
            aria-hidden="true"
            data-testid="collapse-tab-list-placeholder"
          >
            {cloneElement(menuButton, {
              'disabled': true,
              'aria-hidden': true,
              'tabIndex': -1,
            })}
          </div>
        )}
      </HStack>

      {/* Element that always render all the children to keep track of their position and if the available space to render them */}
      <HStack
        data-hidden
        aria-hidden="true"
        justify="start"
        ref={setRootRef}
        xstyle={[styles.hiddenRow, gap !== undefined && styles.gap(`var(--sanity-space-${gap})`)]}
      >
        {cloneElement(menuButton, {
          'disabled': true,
          'aria-hidden': true,
        })}
        {/* The clones measure against this row, known after the first commit. Mounting them
            then, rather than with a viewport root they would re-measure against a commit later,
            keeps it to one measurement; both commits happen before the first paint. */}
        {rootEl &&
          children.map((child) => (
            <ObserveElement
              xstyle={styles.optionObserveElement}
              key={`${child.key}_observer`}
              options={intersectionOptions}
              // Entries are delivered oldest first, so the last one is current
              onIntersectionChange={(e) => handleIntersection(e[e.length - 1], child)}
            >
              {cloneElement(child, {
                'disabled': true,
                'aria-hidden': true,
                'tabIndex': -1,
              })}
            </ObserveElement>
          ))}
      </HStack>
    </VStack>
  )
}
