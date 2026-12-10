import {
  type FocusEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent,
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'

/** The keys `@sanity/ui`'s menu answers with a focus move, also when they are pressed in the search */
const MENU_FOCUS_KEYS = new Set(['ArrowDown', 'ArrowUp', 'End', 'Home', 'Tab'])

/**
 * A touch device opens its on-screen keyboard when a text field takes focus, which would cover the
 * menu's list (the navigation drawer shows these menus on phones). Only a fine pointer with hover,
 * a mouse or trackpad with a physical keyboard, focuses the field.
 */
function canFocusSearchField(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return true
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches
}

/** @internal */
export interface FocusSearchOnOpenMenuProps {
  onFocus: (event: FocusEvent<HTMLDivElement>) => void
  onKeyDownCapture: (event: ReactKeyboardEvent<HTMLDivElement>) => void
  onPointerDownCapture: (event: PointerEvent<HTMLDivElement>) => void
  onPointerMoveCapture: (event: PointerEvent<HTMLDivElement>) => void
}

/** @internal */
export interface FocusSearchOnOpen {
  /** Ref of the search field's input */
  searchRef: (element: HTMLInputElement | null) => (() => void) | void
  /** Spread on the `Menu` that holds the search field */
  menuProps: FocusSearchOnOpenMenuProps
  /** Call from the `MenuButton`'s `onOpen` */
  onOpen: () => void
  /** Call from the `MenuButton`'s `onClose` */
  onClose: () => void
}

/**
 * Focus for a menu with a search field at its top: the field takes focus when the menu opens, so
 * the user can type straight away, and keeps it until the user moves it.
 *
 * The field takes focus before the opened menu is painted, so focus never shows anywhere else
 * first. `@sanity/ui`'s menu focuses its selected item (or, after a keyboard open, its first) on
 * its own a frame after a render that registers it: the opening, and every filter that brings the
 * selected item back. That is at no fixed delay the field could wait out, so until the first key
 * or pointer input in the menu, a focus move onto an item is one of those, and the field takes
 * focus back. Typing in the field moves no focus; only the keys the menu turns into a focus move
 * count.
 *
 * Arrow keys typed in the field move into the list from its ends: ArrowDown to the first visible
 * row, ArrowUp to the last. Rows in a hidden section (a footer hidden while filtering) are skipped.
 * The menu keeps its active row as an index that only its own keys move, so the field steers it
 * with keys: Home, then ArrowDown once per row before the target. The menu updates its index
 * synchronously, so the sequence lands on the target, and the menu then focuses it.
 *
 * @example
 * ```tsx
 * const focusSearch = useFocusSearchOnOpen()
 *
 * <MenuButton
 *   onClose={focusSearch.onClose}
 *   onOpen={focusSearch.onOpen}
 *   menu={
 *     <Menu {...focusSearch.menuProps}>
 *       <TextInput ref={focusSearch.searchRef} />
 *       …
 *     </Menu>
 *   }
 * />
 * ```
 *
 * @internal
 */
export function useFocusSearchOnOpen(): FocusSearchOnOpen {
  const [open, setOpen] = useState(false)
  const searchElementRef = useRef<HTMLInputElement | null>(null)
  // Whether a focus move onto anything but the field is still the menu's own, not the user's
  const keepFocusInSearchRef = useRef(false)

  useLayoutEffect(() => {
    if (open && keepFocusInSearchRef.current) {
      searchElementRef.current?.focus({preventScroll: true})
    }
  }, [open])

  const searchRef = useCallback((element: HTMLInputElement | null) => {
    if (!element) return undefined
    searchElementRef.current = element

    let forwarding = false
    const forward = (key: string) => {
      element.dispatchEvent(new KeyboardEvent('keydown', {key, bubbles: true, cancelable: true}))
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (forwarding || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
      event.preventDefault()
      event.stopPropagation()
      // The rows the menu moves between, in its order (DOM order, enabled), and which of them show
      const menu = element.closest('[data-ui="Menu"]')
      const rows = [
        ...(menu?.querySelectorAll<HTMLElement>(
          '[data-ui="MenuItem"]:not([disabled]):not([data-disabled="true"])',
        ) ?? []),
      ]
      // A section the menu hides (a footer hidden while filtering), not a wrapper of the menu
      const unhidden = rows.filter((row) => {
        const hiddenAncestor = row.closest('[hidden]')
        return !hiddenAncestor || !menu?.contains(hiddenAncestor)
      })
      const laidOut = unhidden.filter((row) => row.getClientRects().length > 0)
      // Without layout (no row has a box, as in a test DOM), only the `hidden` attribute can say
      // which rows show
      const visible = laidOut.length > 0 ? laidOut : unhidden
      const target = event.key === 'ArrowDown' ? visible[0] : visible[visible.length - 1]
      if (!target) return
      forwarding = true
      forward('Home')
      for (let step = rows.indexOf(target); step > 0; step--) forward('ArrowDown')
      forwarding = false
      // When the target already was the menu's active row, its index does not change and the menu
      // does not move the focus: the field hands it over itself, once the menu has had its frame.
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (element.ownerDocument.activeElement === element) target.focus()
        })
      })
    }
    element.addEventListener('keydown', handleKeyDown)

    return () => {
      element.removeEventListener('keydown', handleKeyDown)
      if (searchElementRef.current === element) searchElementRef.current = null
    }
  }, [])

  const menuProps = useMemo<FocusSearchOnOpenMenuProps>(
    () => ({
      onFocus: (event) => {
        const search = searchElementRef.current
        if (!keepFocusInSearchRef.current || !search || event.target === search) return
        // Focusing its active row is also how the menu brings that row into view, which WebKit
        // skips when the focus moves straight on
        const row = event.target
        if (row instanceof Element && row.getClientRects().length > 0) {
          row.scrollIntoView({block: 'nearest', inline: 'nearest'})
        }
        search.focus({preventScroll: true})
      },
      onKeyDownCapture: (event) => {
        if (event.target !== searchElementRef.current || MENU_FOCUS_KEYS.has(event.key)) {
          keepFocusInSearchRef.current = false
        }
      },
      onPointerDownCapture: (event) => {
        if (event.target !== searchElementRef.current) keepFocusInSearchRef.current = false
      },
      onPointerMoveCapture: (event) => {
        if (event.target !== searchElementRef.current) keepFocusInSearchRef.current = false
      },
    }),
    [],
  )

  const onOpen = useCallback(() => {
    keepFocusInSearchRef.current = canFocusSearchField()
    setOpen(true)
  }, [])
  const onClose = useCallback(() => {
    keepFocusInSearchRef.current = false
    setOpen(false)
  }, [])

  return useMemo(
    () => ({searchRef, menuProps, onOpen, onClose}),
    [searchRef, menuProps, onOpen, onClose],
  )
}
