import {type KeyboardEvent, type MouseEvent, type ReactNode} from 'react'
import {Flex, Text, type Tone} from 'ui5'

import {cx} from '../util/cx'
import * as styles from './tabStrip.module.css'

/** The arrow keys, Home and End move focus between the tabs; Enter or Space selects one */
function moveTabFocus(event: KeyboardEvent<HTMLDivElement>) {
  if (event.altKey || event.ctrlKey || event.metaKey) return
  const tabs = Array.from(
    event.currentTarget.querySelectorAll<HTMLElement>(':scope > [role="tab"]'),
  )
  if (tabs.length === 0) return
  const current = tabs.indexOf(document.activeElement as HTMLElement)
  let next: number
  switch (event.key) {
    case 'ArrowLeft':
      next = current === -1 ? tabs.length - 1 : (current - 1 + tabs.length) % tabs.length
      break
    case 'ArrowRight':
      next = current === -1 ? 0 : (current + 1) % tabs.length
      break
    case 'Home':
      next = 0
      break
    case 'End':
      next = tabs.length - 1
      break
    default:
      return
  }
  event.preventDefault()
  tabs[next]?.focus()
}

export interface TabStripProps {
  'aria-label'?: string
  'className'?: string
  'children': ReactNode
}

/**
 * A row of `TabStripTab`s. `ui5`'s `Tabs` styles every tab inside its root, panels included, and
 * owns the ids of its tabs and panels; this list leaves both to the tabs it holds, so their panels
 * can live anywhere and hold tab lists of their own.
 */
export function TabStrip(props: TabStripProps) {
  const {children, className, 'aria-label': ariaLabel} = props
  return (
    <Flex
      aria-label={ariaLabel}
      className={className}
      gap={1}
      onKeyDown={moveTabFocus}
      role="tablist"
    >
      {children}
    </Flex>
  )
}

export interface TabStripTabProps {
  'id': string
  'aria-controls': string | undefined
  /** Text, or text with a count or an icon after it */
  'label': ReactNode
  /** Drawn after the label, for instance a count or a warning icon */
  'icon'?: ReactNode
  'selected': boolean
  /**
   * Whether the tab is the tablist's tab stop. The selected tab is, unless the list has no
   * selected tab and names another one to reach it by.
   */
  'focusable'?: boolean
  'tone'?: Tone
  /** Softens `tone`: the label stays in the tone's softer color when the tab is selected */
  'muted'?: boolean
  'onClick': () => void
  'onDoubleClick'?: (event: MouseEvent<HTMLButtonElement>) => void
}

/** A tab of a `TabStrip`, which looks like `ui5`'s `Tabs.Tab` and takes any label */
export function TabStripTab(props: TabStripTabProps) {
  const {focusable, icon, label, muted, selected, tone, ...rest} = props
  return (
    <Flex
      {...rest}
      alignItems="center"
      aria-selected={selected}
      as="button"
      className={styles.tab}
      data-muted={muted ? '' : undefined}
      gap={1}
      paddingX={2}
      paddingY={1}
      radius={2}
      role="tab"
      tabIndex={(focusable ?? selected) ? 0 : -1}
      tone={tone ?? 'neutral'}
      type="button"
    >
      <Text as="span" className={styles.label} size={1} weight="medium">
        {label}
      </Text>
      {icon}
    </Flex>
  )
}
