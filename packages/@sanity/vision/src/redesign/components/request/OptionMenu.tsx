import {CheckmarkIcon} from '@sanity/icons/Checkmark'
import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {
  type ChangeEvent,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
  type RefObject,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {Box, Flex, Text, VStack, Eyebrow, Button, SearchInput} from 'ui5'

import {VisionMenu, VisionMenuButton, VisionMenuItem} from '../VisionMenu'
import * as styles from './OptionMenu.module.css'

/** Fits the menu to its labels, between a minimum and a maximum, and scrolls the rest */
const MENU_STYLE = {
  width: 'max-content',
  minWidth: 'min(240px, calc(100vw - 24px))',
  maxWidth: 'min(400px, calc(100vw - 24px))',
} as const

/**
 * The menu answers these with a move to the first or last item. In the search they move the
 * caret instead.
 */
const SEARCH_CARET_KEYS = new Set(['End', 'Home'])

function keepCaretKeysInSearch(event: KeyboardEvent<HTMLDivElement>) {
  if (SEARCH_CARET_KEYS.has(event.key)) event.stopPropagation()
}

interface OptionMenuButtonProps {
  /** Id of the trigger, which the field's label points at */
  id: string
  /** Prefix of the trigger (`-select`), menu (`-menu`) and search (`-search`) test ids */
  testId: string
  /** What the trigger shows */
  text: string
  /** The option the trigger stands for, exposed as its `value` like a select's */
  value: string
  /** The menu's items, between the search field (when there is one) and the menu's end */
  children: ReactNode
  /** Placeholder of the search field at the top of the menu; without one, there is no search */
  searchPlaceholder?: string
  searchQuery?: string
  onSearchQueryChange?: (query: string) => void
  /**
   * Called as the menu opens, in the same render: the place to reset the search. The menu
   * stays mounted while closed and fades out when it closes, so a reset then would re-filter the
   * items in view.
   */
  onOpen?: () => void
  /**
   * An element of the menu the menu opens no taller than: it ends where this element ends, or
   * at the edge of the viewport, and scrolls the items after it
   */
  foldRef?: RefObject<HTMLElement | null>
}

/**
 * The trigger and menu shared by the Options pickers (dataset, perspective, variants), laid out
 * like the navbar's perspective menu: a search field pinned at the top that takes focus when
 * the menu opens, then sections of items that size the menu between a minimum and a maximum
 * width. Every trigger has the same size and level, so the pickers line up on the grid.
 */
export function OptionMenuButton({
  id,
  testId,
  text,
  value,
  children,
  searchPlaceholder,
  searchQuery = '',
  onSearchQueryChange,
  onOpen,
  foldRef,
}: OptionMenuButtonProps) {
  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const searchBoxRef = useRef<HTMLDivElement>(null)
  const [foldHeight, setFoldHeight] = useState<number | undefined>(undefined)
  const [searchHeight, setSearchHeight] = useState<number | undefined>(undefined)
  const hasSearch = searchPlaceholder !== undefined

  // The open state is set as the menu opens, and rendered after the menu (and the item a
  // keyboard opening focuses) is shown: the search takes focus from there before the menu is
  // painted, so focus never shows anywhere else first.
  useLayoutEffect(() => {
    if (open) searchRef.current?.focus({preventScroll: true})
  }, [open])

  // Measured once per opening, before the menu is painted, so it never shows at another height
  // first; it keeps the height while the search filters the items, and through the fade-out,
  // until the next opening measures again. The fold's offset in the menu does not depend on
  // where the popover has put the menu, or on how tall the viewport lets it be.
  useLayoutEffect(() => {
    if (!open || !foldRef) return
    const menu = menuRef.current
    const fold = foldRef.current
    if (!menu || !fold || menu.offsetHeight === 0) return
    // The popover scales in, so the rectangles are scaled back to layout pixels
    const menuRect = menu.getBoundingClientRect()
    const scale = menuRect.height / menu.offsetHeight || 1
    const bottom = (fold.getBoundingClientRect().bottom - menuRect.top) / scale
    setFoldHeight(Math.ceil(bottom + menu.scrollTop))
  }, [open, foldRef])

  // The search covers the top of the scrolling items, so a keyboard move up scrolls an item to
  // sit below it. Measured on each opening, as the fold is.
  useLayoutEffect(() => {
    if (!open || !hasSearch) return
    const height = searchBoxRef.current?.offsetHeight
    if (height !== undefined) setSearchHeight(height)
  }, [open, hasSearch])

  const handleOpen = useCallback(() => {
    setOpen(true)
    onOpen?.()
  }, [onOpen])
  const handleClose = useCallback(() => setOpen(false), [])

  return (
    <VisionMenuButton
      button={
        <Button
          className={styles.trigger}
          data-testid={`${testId}-select`}
          iconEnd={ChevronDownIcon}
          id={id}
          // oxlint-disable-next-line @sanity/i18n/no-attribute-string-literals -- button level, not user-facing copy
          level="secondary"
          value={value}
        >
          <Box as="span" flexGrow={1}>
            <Text size={1} trim truncate={1} weight="medium">
              {text}
            </Text>
          </Box>
        </Button>
      }
      menu={
        <VisionMenu
          className={styles.menu}
          data-testid={`${testId}-menu`}
          ref={menuRef}
          // Inline, so the fold height wins over the menu's own maximum height
          style={{
            ...MENU_STYLE,
            scrollPaddingTop: searchHeight,
            ...(foldHeight === undefined ? undefined : {maxHeight: foldHeight}),
          }}
        >
          {hasSearch && (
            // A flex box: Firefox lays a ui5 search input in a block box out over the box's
            // padding, which collapses the box to the input's height
            <Flex
              borderBottom
              className={styles.search}
              flexShrink={0}
              onKeyDown={keepCaretKeysInSearch}
              padding={2}
              ref={searchBoxRef}
            >
              <SearchInput
                data-testid={`${testId}-search`}
                onChange={(event: ChangeEvent<HTMLInputElement>) =>
                  onSearchQueryChange?.(event.currentTarget.value)
                }
                placeholder={searchPlaceholder}
                ref={searchRef}
                value={searchQuery}
              />
            </Flex>
          )}
          <Flex flexDirection="column">{children}</Flex>
        </VisionMenu>
      }
      onClose={handleClose}
      onOpen={handleOpen}
      placement="bottom-start"
    />
  )
}

/** A group heading, as the navbar perspective menu labels its release types */
function OptionMenuGroupLabel({children}: {children: string}) {
  return (
    <Box paddingBottom={1} paddingLeft={2} paddingTop={2}>
      <Eyebrow muted size={0}>
        {children}
      </Eyebrow>
    </Box>
  )
}

/** A group of items, under a heading like the navbar menu's release types, or none */
export function OptionMenuSection({
  title,
  testId,
  children,
  ref,
}: {
  title?: string
  testId?: string
  children: ReactNode
  ref?: Ref<HTMLDivElement>
}) {
  return (
    <Box borderBottom className={styles.section} data-testid={testId} padding={1} ref={ref}>
      <VStack gap={0}>
        {title && <OptionMenuGroupLabel>{title}</OptionMenuGroupLabel>}
        {children}
      </VStack>
    </Box>
  )
}

export interface OptionItemContentProps {
  title: string
  /** A muted line under the title, cut to one line with the whole of it on hover */
  subtitle?: string
  /** Shown before the title, like the perspective dots of the navbar menu */
  icon?: ReactNode
}

/**
 * What an Options picker's item shows, spaced like the navbar perspective menu's items. The
 * colours follow the card, so they stay readable on the hovered and selected backgrounds.
 */
export function OptionItemContent({title, subtitle, icon}: OptionItemContentProps) {
  return (
    <Flex alignItems="flex-start" gap={1}>
      {icon && (
        <Box flexShrink={0} paddingX={2} paddingY={1}>
          {icon}
        </Box>
      )}
      <Flex
        flexDirection="column"
        flexGrow={1}
        gap={2}
        minWidth="0"
        paddingLeft={icon ? 0 : 2}
        paddingRight={2}
        paddingY={1}
      >
        <Text
          as="div"
          size={1}
          style={{color: 'var(--card-fg-color)'}}
          trim={true}
          truncate={1}
          weight="medium"
        >
          {title}
        </Text>
        {subtitle && (
          <Text
            as="div"
            size={0}
            style={{color: 'var(--card-muted-fg-color)'}}
            title={subtitle}
            trim={true}
            truncate={1}
          >
            {subtitle}
          </Text>
        )}
      </Flex>
    </Flex>
  )
}

interface OptionMenuItemProps extends OptionItemContentProps {
  testId: string
  selected: boolean
  onClick: () => void
}

/** A radio item of an Options picker's menu, checked like the result view menu's */
export function OptionMenuItem({
  testId,
  title,
  subtitle,
  icon,
  selected,
  onClick,
}: OptionMenuItemProps) {
  return (
    <VisionMenuItem
      aria-checked={selected}
      className={styles.item}
      data-testid={testId}
      iconRight={selected ? CheckmarkIcon : undefined}
      onClick={onClick}
      role="menuitemradio"
      start={icon}
      subtext={subtitle && <span title={subtitle}>{subtitle}</span>}
      text={title}
    />
  )
}

/** Shown in place of the items when the search matches none */
export function OptionMenuNoMatches({children}: {children: string}) {
  return (
    <Box padding={2}>
      <Text muted size={1}>
        {children}
      </Text>
    </Box>
  )
}
