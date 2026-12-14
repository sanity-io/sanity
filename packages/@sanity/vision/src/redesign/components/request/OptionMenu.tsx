import {CheckmarkIcon} from '@sanity/icons/Checkmark'
import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {SearchIcon} from '@sanity/icons/Search'
import {
  type ChangeEvent,
  type KeyboardEvent,
  isValidElement,
  type ReactElement,
  type ReactNode,
  type Ref,
  type RefObject,
  type ToggleEvent,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {Box, Eyebrow, Flex, Text, VStack} from '@sanity/ui'

import {cx} from '../../util/cx'
import * as redesignStyles from '../redesign.module.css'
import {VisionButton} from '../VisionButton'
import {VisionMenu, VisionMenuButton, VisionMenuItem} from '../VisionMenu'
import {VisionTextInput} from '../VisionTextInput'
import * as styles from './OptionMenu.module.css'

/** Fits the menu to its labels, between a minimum and a maximum, and scrolls the rest */
const MENU_STYLE = {
  width: 'max-content',
  minWidth: 'min(240px, calc(100vw - 24px))',
  maxWidth: 'min(360px, calc(100vw - 24px))',
  overflow: 'auto',
} as const

/**
 * The height a menu with a fold opens at, until it has measured the fold. The browser picks the
 * placement of a popover from its first layout and keeps it while it still fits, so a menu that
 * opens as tall as all its items would land beside its trigger instead of above or below it.
 */
const UNMEASURED_MAX_HEIGHT = 'min(400px, 60dvh)'

/** The keys the menu answers with a focus move, also when they are pressed in the search */
const MENU_FOCUS_KEYS = new Set(['ArrowDown', 'ArrowUp', 'End', 'Home', 'Tab'])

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
   * stays mounted while closed, so a reset then would re-filter the items in view.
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
 * width. Every trigger has the same size and tone, so the pickers line up on the grid.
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
  const [menu, setMenu] = useState<HTMLDivElement | null>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const [foldHeight, setFoldHeight] = useState<number | undefined>(undefined)
  const hasSearch = searchPlaceholder !== undefined

  // The search field takes focus once the opened menu is shown, and keeps it until the user moves
  // it. `Menu` focuses the menu itself, or its first item after a keyboard open, before that.
  const handleToggle = useCallback(
    (event: ToggleEvent<HTMLDivElement>) => {
      const opened = event.newState === 'open'
      setOpen(opened)
      if (opened && hasSearch) searchRef.current?.focus({preventScroll: true})
    },
    [hasSearch],
  )

  // Measured once per opening, before the menu is painted, so it never shows at another height
  // first; it keeps the height while the search filters the items, and through the fade-out,
  // until the next opening measures again. The fold's offset in the menu does not depend on
  // where the popover has put the menu, or on how tall the viewport lets it be.
  useLayoutEffect(() => {
    if (!open || !foldRef) return
    const fold = foldRef.current
    if (!menu || !fold || menu.offsetHeight === 0) return
    // The popover scales in, so the rectangles are scaled back to layout pixels
    const menuRect = menu.getBoundingClientRect()
    const scale = menuRect.height / menu.offsetHeight || 1
    const bottom = (fold.getBoundingClientRect().bottom - menuRect.top) / scale
    setFoldHeight(Math.ceil(bottom + menu.scrollTop))
  }, [open, foldRef, menu])

  const handleOpen = useCallback(() => {
    onOpen?.()
  }, [onOpen])

  return (
    <VisionMenuButton
      button={
        <VisionButton
          className={styles.trigger}
          data-testid={`${testId}-select`}
          iconRight={ChevronDownIcon}
          id={id}
          justify="space-between"
          mode="ghost"
          text={text}
          value={value}
        />
      }
      menu={
        <VisionMenu
          className={cx(redesignStyles.popoverScroll, styles.menu)}
          data-testid={`${testId}-menu`}
          onToggle={handleToggle}
          ref={setMenu}
          // Width is inline so it wins over the menu's own `min-width`
          style={
            foldRef ? {...MENU_STYLE, maxHeight: foldHeight ?? UNMEASURED_MAX_HEIGHT} : MENU_STYLE
          }
        >
          {hasSearch && (
            <Box borderBottom flexShrink={0} padding={2}>
              <VisionTextInput
                data-testid={`${testId}-search`}
                icon={SearchIcon}
                onChange={(event: ChangeEvent<HTMLInputElement>) =>
                  onSearchQueryChange?.(event.currentTarget.value)
                }
                onKeyDown={(event: KeyboardEvent<HTMLInputElement>) => {
                  // Typing in the search moves no focus; only the keys the menu turns into a
                  // focus move do, and the ones it has no use for stay in the field
                  if (!MENU_FOCUS_KEYS.has(event.key)) event.stopPropagation()
                }}
                placeholder={searchPlaceholder}
                ref={searchRef}
                value={searchQuery}
              />
            </Box>
          )}
          <Flex flexDirection="column">{children}</Flex>
        </VisionMenu>
      }
      onOpen={handleOpen}
      placement="bottom-start"
    />
  )
}

/** A group heading, as the navbar perspective menu labels its release types */
export function OptionMenuGroupLabel({children}: {children: string}) {
  return (
    <Box paddingBottom={1} paddingLeft={2} paddingTop={2}>
      <Eyebrow as="div" muted size={0}>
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

function isIconElement(icon: ReactNode): icon is ReactElement {
  return isValidElement(icon)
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

/** A radio item of an Options picker's menu */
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
      data-testid={testId}
      icon={isIconElement(icon) ? icon : undefined}
      iconRight={selected ? CheckmarkIcon : undefined}
      onClick={onClick}
      role="menuitemradio"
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
