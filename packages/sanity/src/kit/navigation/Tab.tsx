import {primitives} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {Tabs, TabsTab} from '@ui-sdk/react/tabs'
import {
  type ElementType,
  type HTMLProps,
  type ReactNode,
  type Ref,
  use,
  useLayoutEffect,
} from 'react'
import {KitTabSelectionContext} from 'sanity/_singletons'

import {renderIcon, stateStyles} from '../interactive/helpers'
import {
  fieldIconStyles,
  fontSizeStyles,
  paddingStyles,
  type Responsive,
} from '../interactive/responsive'
import {shared} from '../interactive/styles'
import {
  bleedDisabledStyle,
  bleedItemStyle,
  bleedMutedStyle,
  bleedSelectedStyle,
  type SelectableTone,
} from '../interactive/tone'
import {Text} from '../primitives/Text'
import {sx} from '../sx'

const styles = stylex.create({
  root: {display: 'contents'},
  tab: {
    alignItems: 'center',
    appearance: 'none',
    borderRadius: primitives['--sanity-radius-3'],
    borderWidth: 0,
    boxSizing: 'border-box',
    cursor: 'default',
    display: 'inline-flex',
    fontFamily: primitives['--sanity-font-family-sans'],
    fontWeight: primitives['--sanity-font-text-weight-medium'],
    gap: primitives['--sanity-space-3'],
    margin: 0,
    textAlign: 'center',
  },
  disabled: {cursor: 'not-allowed'},
  label: {color: 'inherit'},
  icon: {
    alignItems: 'center',
    color: 'var(--item-icon-color, currentcolor)',
    display: 'flex',
  },
})

/** @public */
export type TabTone = Exclude<SelectableTone, 'suggest'>

/** @public */
export interface TabProps extends Omit<
  HTMLProps<HTMLButtonElement>,
  'as' | 'label' | 'type' | 'width' | 'ref'
> {
  /** StyleX styles from the caller, applied last. */
  'xstyle'?: stylex.StyleXStyles
  'aria-controls': string
  'focused'?: boolean
  'fontSize'?: Responsive<number>
  'icon'?: ElementType | ReactNode
  /** An icon after the label. */
  'iconRight'?: ElementType | ReactNode
  'id': string
  'label'?: ReactNode
  /** Mutes the colours of a tab that isn't selected. */
  'muted'?: boolean
  'padding'?: Responsive<number>
  'ref'?: Ref<HTMLButtonElement>
  'selected'?: boolean
  'tone'?: TabTone
}

/**
 * Same props as v4's `Tab`. `selected` is the caller's, so a press runs `onClick` and the caller
 * moves `selected`. The UI SDK adds the tab role and `aria-selected`, and the roving tab stop. A
 * `Tab` outside a `TabList` is a lone tab.
 * @internal
 */
export function Tab(props: TabProps) {
  const {
    children,
    className,
    disabled,
    focused: _focused,
    fontSize = 1,
    icon,
    iconRight,
    id,
    label,
    muted,
    onClick,
    padding = 2,
    selected,
    style,
    tone = 'default',
    xstyle,
    ...rest
  } = props

  const list = use(KitTabSelectionContext)
  useLayoutEffect(() => (selected ? list?.select(id) : undefined), [id, list, selected])

  const tabStyles = stateStyles<{disabled: boolean}>(
    (state) => [
      styles.tab,
      shared.text,
      shared.focusRing,
      bleedItemStyle(tone),
      muted && bleedMutedStyle(tone),
      selected && bleedSelectedStyle(tone),
      state.disabled && [styles.disabled, bleedDisabledStyle(tone)],
      paddingStyles(padding),
      fontSizeStyles(fontSize),
      xstyle,
    ],
    className,
    style,
  )

  const tab = (
    <TabsTab
      data-ui="Tab"
      {...rest}
      {...tabStyles}
      aria-disabled={disabled || undefined}
      disabled={disabled}
      id={id}
      // A disabled UI SDK tab stays focusable, so it is still a button that can be clicked.
      onClick={disabled ? undefined : onClick}
      value={id}
    >
      {icon ? (
        <span {...sx([styles.icon, fieldIconStyles(fontSize)])}>{renderIcon(icon)}</span>
      ) : null}
      {label === undefined || label === null ? null : (
        <Text size={fontSize} weight="medium" xstyle={styles.label}>
          {label}
        </Text>
      )}
      {children}
      {iconRight ? (
        <span {...sx([styles.icon, fieldIconStyles(fontSize)])}>{renderIcon(iconRight)}</span>
      ) : null}
    </TabsTab>
  )

  if (list) return tab

  // v4 renders a `Tab` outside a `TabList` as a lone tab, and so does this
  return (
    <Tabs
      {...sx(styles.root)}
      onValueChange={(_value, details) => details.cancel()}
      value={selected ? id : null}
    >
      {tab}
    </Tabs>
  )
}
