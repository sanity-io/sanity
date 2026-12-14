import {type ComponentProps, type KeyboardEvent, type ReactNode} from 'react'
import {Text} from '@sanity/ui'

import {cx} from '../util/cx'
import {VisionButton, type VisionButtonTone} from './VisionButton'
import * as styles from './VisionTabs.module.css'

/**
 * Moves focus between the tabs of a tab list with ArrowLeft and ArrowRight, wrapping at the ends,
 * and to the first and last tab with Home and End. Focus only moves: a tab is picked by pressing it.
 */
function handleTabListKeyDown(event: KeyboardEvent<HTMLDivElement>) {
  if (event.altKey || event.ctrlKey || event.metaKey) return
  const tabs = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]'))
  if (tabs.length === 0) return
  const index = tabs.indexOf(document.activeElement as HTMLElement)
  let next: HTMLElement | undefined
  if (event.key === 'ArrowRight') next = tabs[index === -1 ? 0 : (index + 1) % tabs.length]
  else if (event.key === 'ArrowLeft') {
    next = tabs[index === -1 ? tabs.length - 1 : (index - 1 + tabs.length) % tabs.length]
  } else if (event.key === 'Home') next = tabs[0]
  else if (event.key === 'End') next = tabs.at(-1)
  if (!next) return
  event.preventDefault()
  next.focus()
}

export type VisionTabListProps = Omit<ComponentProps<'div'>, 'role'>

/** A row of `VisionTab`s */
export function VisionTabList({className, onKeyDown, ...rest}: VisionTabListProps) {
  return (
    <div
      {...rest}
      className={cx(styles.tabList, className)}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (!event.defaultPrevented) handleTabListKeyDown(event)
      }}
      role="tablist"
    />
  )
}

export interface VisionTabProps extends Omit<
  ComponentProps<typeof VisionButton>,
  'children' | 'mode' | 'role' | 'selected' | 'text' | 'tone' | 'type'
> {
  label: ReactNode
  selected: boolean
  /** Whether the tab is the tab list's tab stop, which is the selected one unless told otherwise */
  focusable?: boolean
  tone?: VisionButtonTone
}

/**
 * A tab of a `VisionTabList`. It can be the tab stop without being selected: a collapsed panel
 * shows no tab as selected, and keyboard users still reach the tab that was open.
 */
export function VisionTab(props: VisionTabProps) {
  const {className, focusable, label, selected, tone, ...rest} = props
  return (
    <VisionButton
      {...rest}
      aria-selected={selected}
      className={cx(styles.tab, className)}
      mode="bleed"
      role="tab"
      selected={selected}
      tabIndex={(focusable ?? selected) ? 0 : -1}
      tone={tone}
      type="button"
    >
      <Text as="span" size={1} trim weight="medium">
        {label}
      </Text>
    </VisionButton>
  )
}
