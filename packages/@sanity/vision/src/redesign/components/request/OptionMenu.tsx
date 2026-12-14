import {
  DropdownMenu,
  DropdownMenuGroup,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from '@astryxdesign/core/DropdownMenu'
import {HStack} from '@astryxdesign/core/HStack'
import {VStack} from '@astryxdesign/core/VStack'
import {SearchIcon} from '@sanity/icons/Search'
import * as stylex from '@stylexjs/stylex'
import {
  type ChangeEvent,
  type ReactNode,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'

import {VisionInput} from '../../../ui/inputs'
import {layoutStyles} from '../../../ui/layout'
import {VisionText} from '../../../ui/VisionText'

const labelStyles = stylex.create({uppercase: {textTransform: 'uppercase'}})

/** How many frames the search field may take the focus back for as the menu opens */
const MAX_FOCUS_FRAMES = 30

/** Fits the menu to its labels, from a minimum width */
const MENU_MIN_WIDTH = 240

interface OptionMenuButtonProps {
  /** Id of the trigger, which the field's label points at */
  id: string
  /** Prefix of the trigger (`-select`) and search (`-search`) test ids */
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
}

/**
 * The trigger and menu shared by the Options pickers (dataset, perspective, variants): a search
 * field pinned at the top that takes focus when the menu opens, then sections of items that size
 * the menu from a minimum width. Every trigger has the same size and tone, so the pickers line up
 * on the grid.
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
}: OptionMenuButtonProps) {
  const searchRef = useRef<HTMLInputElement>(null)
  const hasSearch = searchPlaceholder !== undefined

  const handleOpenChange = useCallback(
    (isOpen: boolean) => {
      if (isOpen) onOpen?.()
    },
    [onOpen],
  )

  // The search field takes focus as the menu mounts it, and keeps it until the user moves it. The
  // menu moves focus itself as it opens, at no fixed time the field could wait out, so the field
  // takes the focus back for a few frames, until the first key or press of the user.
  const attachSearch = useCallback((input: HTMLInputElement | null) => {
    searchRef.current = input
    if (!input) return undefined
    let userMoved = false
    let frames = 0
    let frame = 0
    const onInput = (event: Event) => {
      if (event.target !== input) userMoved = true
    }
    const refocus = () => {
      if (!input.isConnected || userMoved || frames > MAX_FOCUS_FRAMES) return
      if (document.activeElement !== input) input.focus({preventScroll: true})
      frames += 1
      frame = requestAnimationFrame(refocus)
    }
    document.addEventListener('pointerdown', onInput, true)
    document.addEventListener('keydown', onInput, true)
    refocus()
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('pointerdown', onInput, true)
      document.removeEventListener('keydown', onInput, true)
    }
  }, [])

  return (
    <DropdownMenu
      alignment="start"
      button={{
        id,
        label: text,
        size: 'sm',
        value,
        variant: 'ghost',
        xstyle: layoutStyles.fullWidth,
      }}
      data-testid={`${testId}-select`}
      header={
        hasSearch ? (
          <VStack padding={2}>
            <VisionInput
              data-testid={`${testId}-search`}
              fontSize={1}
              icon={SearchIcon}
              onChange={(event: ChangeEvent<HTMLInputElement>) =>
                onSearchQueryChange?.(event.currentTarget.value)
              }
              placeholder={searchPlaceholder}
              radius={2}
              ref={attachSearch}
              value={searchQuery}
            />
          </VStack>
        ) : undefined
      }
      menuWidth={MENU_MIN_WIDTH}
      onOpenChange={handleOpenChange}
      placement="below"
    >
      {children}
    </DropdownMenu>
  )
}

/** A group heading, as the navbar perspective menu labels its release types */
export function OptionMenuGroupLabel({children}: {children: string}) {
  return (
    <VStack paddingBlockEnd={1} paddingInlineStart={2} paddingBlockStart={2}>
      <VisionText as="div" muted size={0} weight="semibold" xstyle={labelStyles.uppercase}>
        {children}
      </VisionText>
    </VStack>
  )
}

/** A group of items, under a heading like the navbar menu's release types, or none */
export function OptionMenuSection({
  title,
  testId,
  children,
}: {
  title?: string
  testId?: string
  children: ReactNode
}) {
  return (
    <DropdownMenuGroup data-testid={testId} title={title}>
      {children}
    </DropdownMenuGroup>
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
    <HStack align="start" gap={1}>
      {icon && (
        <VStack paddingInline={2} paddingBlock={1} xstyle={layoutStyles.noShrink}>
          {icon}
        </VStack>
      )}
      <VStack
        gap={2}
        paddingInlineEnd={2}
        paddingBlock={1}
        xstyle={[layoutStyles.minWidth0, layoutStyles.growOnly]}
      >
        <VisionText as="div" size={1} truncate={1} weight="medium">
          {title}
        </VisionText>
        {subtitle && (
          <VisionText as="div" muted size={0} title={subtitle} truncate={1}>
            {subtitle}
          </VisionText>
        )}
      </VStack>
    </HStack>
  )
}

interface OptionMenuItemProps extends OptionItemContentProps {
  testId: string
  selected: boolean
  onClick: () => void
}

/**
 * A radio item of an Options picker's menu. The item is its own radio group, as the picker knows
 * which item is chosen, not which of its siblings are.
 */
export function OptionMenuItem({
  testId,
  title,
  subtitle,
  icon,
  selected,
  onClick,
}: OptionMenuItemProps) {
  return (
    <DropdownMenuRadioGroup label={title} onChange={onClick} value={selected ? testId : undefined}>
      <DropdownMenuRadioItem
        data-testid={testId}
        description={subtitle}
        icon={icon}
        label={title}
        value={testId}
      />
    </DropdownMenuRadioGroup>
  )
}

/** Shown in place of the items when the search matches none */
export function OptionMenuNoMatches({children}: {children: string}) {
  return (
    <VStack padding={2}>
      <VisionText muted size={1}>
        {children}
      </VisionText>
    </VStack>
  )
}
