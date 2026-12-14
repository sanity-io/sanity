import * as stylex from '@stylexjs/stylex'
import difference from 'lodash-es/difference.js'
import {
  Children,
  cloneElement,
  Fragment,
  memo,
  type ReactNode,
  useCallback,
  useImperativeHandle,
  useMemo,
  useState,
  type RefAttributes,
} from 'react'

import {Flex, type GapProps, type LayoutProps} from '../../../kit'
import {type MenuButtonProps} from '../../../ui-components/menuButton/MenuButton'
import {Tooltip} from '../../../ui-components/tooltip/Tooltip'
import {ContextMenuButton} from '../contextMenuButton/ContextMenuButton'
import {CollapseMenuDivider} from './CollapseMenuDivider'
import {CollapseOverflowMenu} from './CollapseOverflowMenu'
import {ObserveElement, type ObservedIntersection} from './ObserveElement'

/** @internal */
export interface CollapseMenuProps {
  children: ReactNode | ReactNode[]
  collapsed?: boolean
  collapseText?: boolean
  disableRestoreFocusOnClose?: boolean
  gap?: GapProps['gap']
  menuButtonProps?: Omit<MenuButtonProps, 'id' | 'menu' | 'button'> & {
    id?: string
    button?: React.JSX.Element
  }
  onMenuClose?: () => void
}

const FOCUS_RING_PADDING = 3

const NO_ELEMENTS: React.JSX.Element[] = []

const styles = stylex.create({
  option: {
    listStyle: 'none',
    whiteSpace: 'nowrap',
  },
  outer: {
    padding: FOCUS_RING_PADDING,
    margin: -FOCUS_RING_PADDING,
    boxSizing: 'border-box',
  },
  root: {
    borderRadius: 'inherit',
    position: 'relative',
  },
  row: {
    width: 'max-content',
    visibility: {'default': null, ':is([data-hidden="true"])': 'hidden'},
    position: {'default': null, ':is([data-hidden="true"])': 'relative'},
    marginTop: {'default': null, ':is([data-hidden="true"])': -1},
    height: {'default': null, ':is([data-hidden="true"])': 1},
  },
})

function _isReactElement(node: unknown): node is React.JSX.Element {
  return Boolean(node)
}

interface IntersectionEntry {
  intersects: boolean
  element: React.JSX.Element
  // todo: potentially add bounding rects so we can calculate how many we can fit non-collapsed vs collapsed
}

type ElementIntersections = Record<string, IntersectionEntry>

/** @internal */
export function CollapseMenu(props: CollapseMenuProps & RefAttributes<any>) {
  const {
    ref,
    children,
    collapsed,
    disableRestoreFocusOnClose,
    onMenuClose,
    menuButtonProps,
    ...rest
  } = props

  const menuOptions = useMemo(() => Children.toArray(children).filter(_isReactElement), [children])
  const menuButton = useMemo(
    () => menuButtonProps?.button || <ContextMenuButton />,
    [menuButtonProps],
  )

  if (collapsed) {
    // We're showing everything collapsed (e.g. not auto-collapsing), so just delegate straight to the Menu
    return (
      <CollapseOverflowMenu
        ref={ref}
        disableRestoreFocusOnClose={disableRestoreFocusOnClose}
        menuButton={menuButton}
        menuButtonProps={menuButtonProps}
        menuOptions={menuOptions}
        onMenuClose={onMenuClose}
      />
    )
  }
  return (
    <AutoCollapseMenu
      {...rest}
      ref={ref}
      disableRestoreFocusOnClose={disableRestoreFocusOnClose}
      menuButtonProps={menuButtonProps}
      menuOptions={menuOptions}
      onMenuClose={onMenuClose}
    />
  )
}

/** @internal */
export function AutoCollapseMenu(
  props: Omit<CollapseMenuProps, 'children' | 'collapsed'> & {
    menuOptions: React.JSX.Element[]
  } & RefAttributes<HTMLDivElement>,
) {
  const {
    ref,
    collapseText = true,
    disableRestoreFocusOnClose,
    gap,
    menuOptions,
    menuButtonProps,
    onMenuClose,
    ...rest
  } = props

  // The measurement root is the outer element, whose width does not depend on whether the
  // overflow button is shown. The column the rows sit in gives way to that button, so measuring
  // against it would judge the expanded options by a width they only have while the button is
  // provisionally there, and flip to expanded once it is gone.
  const [rootEl, setRootEl] = useState<HTMLDivElement | null>(null)
  // Ignores the detach: when an option suspends (a lazy icon), the nearest boundary hides this
  // subtree and detaches its refs. Dropping the element would unmount the measurement rows that
  // suspended, so the boundary would reveal the subtree, the ref would mount them again, and they
  // would suspend again, until "Maximum update depth exceeded". The element survives the hiding.
  const setRootRef = useCallback((element: HTMLDivElement | null) => {
    if (element) setRootEl(element)
  }, [])
  // The handle is the root element once it is known; typed nullable for the first commit
  useImperativeHandle<HTMLDivElement | null, HTMLDivElement | null>(ref, () => rootEl, [rootEl])

  // We use this to keep track of intersections for expanded options
  const [expandedIntersections, setExpandedIntersections] = useState<ElementIntersections>({})

  // We use this to keep track of intersections for collapsed options
  const [collapsedIntersections, setCollapsedIntersections] = useState<ElementIntersections>({})

  const intersectionOptions = useMemo(
    () => ({
      root: rootEl,
      // safari needs threshold to be < 1
      threshold: 0.99,
      // The outer element clips, so the observer measures against its padding box; the negative
      // horizontal margin takes the focus-ring padding back out, leaving 2px of tolerance on the
      // content box like the vertical margin
      rootMargin: `2px -${FOCUS_RING_PADDING - 2}px`,
    }),
    [rootEl],
  )

  // Make a list of all element keys of menu options
  const menuOptionKeys = useMemo(() => menuOptions.map((child) => child.key), [menuOptions])

  // List of intersections we have not yet received
  const pendingIntersections = useMemo(
    () => [
      ...difference(menuOptionKeys, Object.keys(expandedIntersections)),
      ...difference(menuOptionKeys, Object.keys(collapsedIntersections)),
    ],
    [menuOptionKeys, expandedIntersections, collapsedIntersections],
  )

  // Get a list of the expanded elements that are currently overflowing
  const overflowingExpandedElements = useMemo(
    () =>
      menuOptions.filter((optionElement) => {
        const entry = expandedIntersections[optionElement.key as string]
        return entry && !entry.intersects
      }),
    [expandedIntersections, menuOptions],
  )

  const handleExpandedIntersection = useCallback(
    (e: ObservedIntersection, element: React.JSX.Element) => {
      setExpandedIntersections((current) => {
        const key = element.key
        if (key === null) {
          throw new Error('Expected element to have a non-null key')
        }
        const nextState = {
          intersects: e.isIntersecting,
          element: element,
        }

        const currentState = current[key]
        if (!currentState || currentState.intersects !== nextState.intersects) {
          return {
            ...current,
            [key]: nextState,
          }
        }
        return current
      })
    },
    [],
  )

  const handleCollapsedIntersection = useCallback(
    (e: ObservedIntersection, element: React.JSX.Element) => {
      setCollapsedIntersections((current) => {
        const key = element.key
        if (key === null) {
          throw new Error('Expected child element to have a non-null key')
        }
        const currentElementIntersection = current[key]

        const nextElementIntersection = {
          intersects: e.isIntersecting,
          element,
        }
        return currentElementIntersection?.intersects === nextElementIntersection.intersects
          ? current
          : {
              ...current,
              [key]: nextElementIntersection,
            }
      })
    },
    [],
  )

  // An array of children rendered in their collapsed state
  const collapsedElements = useMemo(
    () =>
      menuOptions.map((optionElement) => {
        const {collapsedProps} = optionElement.props
        const modeProps = collapsedProps
        const text = collapseText ? undefined : optionElement.props.text

        return cloneElement(optionElement, {
          ...modeProps,
          text: text,
        })
      }),
    [menuOptions, collapseText],
  )

  const shouldCollapse = overflowingExpandedElements.length > 0

  // Even if rendered collapsed, there might not be space to render all, so put the overflowing
  // ones into the menu. The collapsed row is measured beside the overflow button, so its answers
  // only apply once the menu collapses: expanded options that all fit the row render without a
  // menu, even when they would not fit beside its button (with `collapseText` off they are no
  // narrower collapsed).
  const overflowingCollapsedOptionElements = useMemo(
    () =>
      shouldCollapse
        ? menuOptions.filter((optionElement) => {
            const intersection = collapsedIntersections[optionElement.key as string]
            return !intersection?.intersects
          })
        : NO_ELEMENTS,
    [menuOptions, collapsedIntersections, shouldCollapse],
  )

  const visibleMenuOptions = shouldCollapse
    ? collapsedElements.filter((optionElement) => {
        const intersection = collapsedIntersections[optionElement.key as string]
        return intersection?.intersects
      })
    : menuOptions

  const menuButton = useMemo(
    () => menuButtonProps?.button || <ContextMenuButton />,
    [menuButtonProps],
  )

  return (
    <Flex
      alignItems="center"
      data-ui="CollapseMenu"
      overflow="hidden"
      ref={setRootRef}
      xstyle={styles.outer}
      {...rest}
    >
      <Flex
        flexDirection="column"
        flexBasis="0%"
        flexGrow={1}
        justifyContent="center"
        xstyle={styles.root}
      >
        {/* The actual visible options */}
        <Flex gap={gap} xstyle={styles.row}>
          {pendingIntersections.length === 0 &&
            visibleMenuOptions.map((optionElement, index) => {
              const {dividerBefore, tooltipText = '', tooltipProps = {}} = optionElement.props
              const hidden =
                !optionElement.key ||
                !(optionElement.key in expandedIntersections) ||
                overflowingCollapsedOptionElements.includes(optionElement)
              return (
                <Fragment key={optionElement.key}>
                  {dividerBefore && index !== 0 && <CollapseMenuDivider hidden={hidden} />}
                  <Tooltip portal disabled={!tooltipText} content={tooltipText} {...tooltipProps}>
                    <Flex>
                      {cloneElement(optionElement, {
                        'disabled': optionElement.props.disabled || hidden,
                        'aria-hidden': hidden,
                      })}
                    </Flex>
                  </Tooltip>
                </Fragment>
              )
            })}
        </Flex>
        {/* The hidden rows measure against the outer element, known after the first commit.
            Mounting them then, rather than with a viewport root they would re-measure against a
            commit later, keeps it to one measurement; both commits happen before the first paint. */}
        {rootEl && (
          <>
            {/* Rendered hidden in order to calculate intersections for original (expanded) menu
                options. Expanded options never share the row with the overflow button, so they
                are measured against the whole width. */}
            <RenderHidden
              gap={gap}
              elements={menuOptions}
              intersectionOptions={intersectionOptions}
              onIntersectionChange={handleExpandedIntersection}
            />
            {/* Rendered hidden in order to calculate intersections for collapsed menu options.
                Collapsed options that do not all fit share the row with the overflow button, so a
                clone of it leads this row: an option fits when it fits beside the button. When
                every option does, the button is left out and the extra room goes unused. */}
            <RenderHidden
              gap={gap}
              elements={collapsedElements}
              intersectionOptions={intersectionOptions}
              leading={menuButton}
              onIntersectionChange={handleCollapsedIntersection}
            />
          </>
        )}
      </Flex>

      {/* Show the collapsed items that doesn't fit in a menu */}
      {overflowingCollapsedOptionElements.length > 0 && (
        <Flex marginLeft={gap as LayoutProps['marginLeft']}>
          <CollapseOverflowMenu
            disableRestoreFocusOnClose={disableRestoreFocusOnClose}
            menuButton={menuButton}
            menuButtonProps={menuButtonProps}
            menuOptions={overflowingCollapsedOptionElements}
            onMenuClose={onMenuClose}
          />
        </Flex>
      )}
    </Flex>
  )
}

const RenderHidden = memo(function RenderHidden(props: {
  elements: React.JSX.Element[]
  gap?: GapProps['gap']
  intersectionOptions: IntersectionObserverInit
  /** An element that takes up room at the start of the row, measured against like the options */
  leading?: React.JSX.Element
  onIntersectionChange: (e: ObservedIntersection, element: React.JSX.Element) => void
}) {
  const {elements, gap, intersectionOptions, leading, onIntersectionChange} = props
  return (
    <Flex data-hidden aria-hidden="true" gap={gap} overflow="hidden" xstyle={styles.row}>
      {leading &&
        // A footprint only: it must not answer queries meant for the element it stands in for,
        // nor reach the caller through that element's ref (`cloneElement` keeps it otherwise)
        cloneElement(leading, {
          'disabled': true,
          'aria-hidden': true,
          'tabIndex': -1,
          'id': undefined,
          'data-testid': undefined,
          'ref': null,
        })}
      {elements.map((element, index) => {
        const {dividerBefore} = element.props
        return (
          <Fragment key={element.key}>
            {dividerBefore && index !== 0 && <CollapseMenuDivider hidden />}

            <ObserveElement
              xstyle={styles.option}
              options={intersectionOptions}
              // Entries are delivered oldest first, so the last one is current
              onIntersectionChange={(e) => onIntersectionChange(e[e.length - 1], element)}
            >
              <Flex>
                {cloneElement(element, {
                  'disabled': true,
                  'aria-hidden': true,
                })}
              </Flex>
            </ObserveElement>
          </Fragment>
        )
      })}
    </Flex>
  )
})
