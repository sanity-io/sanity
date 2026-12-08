// The look of the Design options window, ported from the old Variants 2.0 design studio
// (design-options/DesignOptions.tsx): its surface layers, status dot, section label, segmented
// control and footer action. The colours mix the Studio tokens, so light and dark follow the theme.

import {Box, Button, Card, Flex, Text} from '@sanity/ui'
import {type ComponentType, type CSSProperties, type KeyboardEvent, useRef} from 'react'

/** Icons beside labels in the footer and card links are 18px. */
export const ICON_18 = {fontSize: 18} as const

const MIX = (pct: number) =>
  `color-mix(in srgb, var(--card-bg-color) ${pct}%, var(--card-link-fg-color))`

/** A soft gradient behind everything, a lifted title band, raised cards, a translucent rail and footer. */
export const SURFACE = {
  window: `linear-gradient(180deg, ${MIX(95)} 0%, ${MIX(88)} 100%)`,
  band: {
    background: 'var(--card-bg-color)',
    boxShadow: '0 1px 0 var(--card-border-color), 0 2px 8px rgba(0, 0, 0, 0.05)',
    position: 'relative',
    zIndex: 1,
  } as const,
  raised: {
    background: 'var(--card-bg-color)',
    borderRadius: 10,
    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.06), 0 4px 14px rgba(0, 0, 0, 0.05)',
  } as const,
  panel: {
    background: 'color-mix(in srgb, var(--card-bg-color) 62%, transparent)',
    border: '1px solid var(--card-border-color)',
    borderRadius: 10,
  } as const,
  footer: {
    background: 'color-mix(in srgb, var(--card-bg-color) 70%, transparent)',
    borderTop: '1px solid var(--card-border-color)',
  } as const,
  selected:
    'linear-gradient(180deg, color-mix(in srgb, var(--card-badge-suggest-dot-color) 9%, var(--card-bg-color)) 0%, var(--card-bg-color) 70%)',
}

export type Dot = 'positive' | 'suggest' | 'caution' | 'default'

export function StatusDot(props: {color: Dot; title: string}) {
  const {color, title} = props
  return (
    <span
      aria-label={title}
      role="img"
      style={{
        background:
          color === 'default'
            ? 'var(--card-muted-fg-color)'
            : `var(--card-badge-${color}-dot-color)`,
        borderRadius: '50%',
        display: 'block',
        flex: 'none',
        height: 8,
        opacity: color === 'default' ? 0.5 : 1,
        width: 8,
      }}
      title={title}
    />
  )
}

export function Label(props: {children: string; accent?: boolean}) {
  return (
    <Text
      muted={!props.accent}
      size={0}
      style={{
        letterSpacing: '0.04em',
        textTransform: 'uppercase',
        ...(props.accent ? {color: 'var(--card-link-fg-color)'} : {}),
      }}
      weight="medium"
    >
      {props.children}
    </Text>
  )
}

export interface SegmentOption<T> {
  value: T
  label: string
  title?: string
}

/** One control style for the whole window: 25px buttons, the selected one filled. Arrows move inside it. */
export function Segmented<T extends string>(props: {
  ariaLabel: string
  options: SegmentOption<T>[]
  value: T
  onChange: (value: T) => void
  testId?: string
}) {
  const {ariaLabel, options, value, onChange} = props
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
    event.preventDefault()
    const step = event.key === 'ArrowRight' ? 1 : -1
    const at =
      (options.findIndex((o) => o.value === value) + step + options.length) % options.length
    onChange(options[at].value)
    refs.current[at]?.focus()
  }
  return (
    <Card
      border
      data-testid={props.testId}
      padding={0}
      radius={2}
      style={{display: 'inline-flex', padding: 3}}
      tone="transparent"
    >
      <Flex aria-label={ariaLabel} gap={1} onKeyDown={onKeyDown} role="radiogroup">
        {options.map((option, index) => {
          const selected = option.value === value
          return (
            <Box key={option.value}>
              <Button
                aria-checked={selected}
                data-testid={props.testId ? `${props.testId}-${option.value}` : undefined}
                fontSize={1}
                mode={selected ? 'default' : 'bleed'}
                onClick={() => onChange(option.value)}
                padding={2}
                ref={(el: HTMLButtonElement | null) => {
                  refs.current[index] = el
                }}
                role="radio"
                style={{height: 25}}
                tabIndex={selected ? 0 : -1}
                text={option.label}
                title={option.title}
                tone={selected ? 'primary' : 'default'}
              />
            </Box>
          )
        })}
      </Flex>
    </Card>
  )
}

/** A footer action: an 18px icon and a label; icon only (with a tooltip) when the window is narrow. */
export function FooterAction(props: {
  icon: ComponentType<{style?: CSSProperties}>
  label: string
  iconOnly?: boolean
  onClick?: () => void
  selected?: boolean
  testId?: string
}) {
  const Icon = props.icon
  return (
    <Button
      aria-label={props.label}
      data-testid={props.testId}
      fontSize={1}
      icon={<Icon style={ICON_18} />}
      mode="bleed"
      onClick={props.onClick}
      padding={2}
      selected={props.selected}
      style={{height: 33, ...(props.iconOnly ? {width: 33} : {})}}
      text={props.iconOnly ? undefined : props.label}
      title={props.label}
    />
  )
}
