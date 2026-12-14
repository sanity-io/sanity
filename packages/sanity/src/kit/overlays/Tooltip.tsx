import {primitives, semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {
  Tooltip as UiTooltip,
  TooltipArrow,
  TooltipContent,
  TooltipTrigger,
} from '@ui-sdk/react/tooltip'
import {
  // oxlint-disable-next-line eslint/no-restricted-imports -- the kit is imported relatively into the one `sanity` bundle, so its contexts cannot be duplicated
  createContext,
  type HTMLProps,
  type ReactNode,
  type Ref,
  use,
} from 'react'

import {parsePlacement, type Placement} from '../interactive/placement'
import {paddingStyles, type Responsive} from '../interactive/responsive'
import {shared} from '../interactive/styles'
import {sx} from '../sx'
import {Layer} from './Layer'

const styles = stylex.create({
  content: {
    backgroundColor: semantic['--sanity-color-surface-default-bg'],
    borderRadius: primitives['--sanity-radius-2'],
    boxShadow: semantic['--sanity-elevation-3'],
    boxSizing: 'border-box',
    color: semantic['--sanity-color-surface-default-fg'],
    fontFamily: primitives['--sanity-font-family-sans'],
    fontSize: primitives['--sanity-font-text-1-font-size'],
    lineHeight: primitives['--sanity-font-text-1-line-height'],
    margin: 0,
    maxWidth: 'min(320px, calc(100vw - 16px))',
    pointerEvents: 'none',
    zIndex: primitives['--sanity-layer-tooltip'],
  },
  contents: {display: 'contents'},
  dark: {colorScheme: 'dark'},
  light: {colorScheme: 'light'},
  arrow: {
    backgroundColor: semantic['--sanity-color-surface-default-bg'],
    height: primitives['--sanity-space-2'],
    transform: 'rotate(45deg)',
    width: primitives['--sanity-space-2'],
  },
})

/** @public */
export type Delay = number | {open: number; close?: number}

/** @public */
export interface TooltipProps extends Omit<
  HTMLProps<HTMLDivElement>,
  'as' | 'children' | 'content' | 'ref'
> {
  /** StyleX styles from the caller, applied last. */
  xstyle?: stylex.StyleXStyles
  /** @beta */
  animate?: boolean
  arrow?: boolean
  boundaryElement?: HTMLElement | null
  children?: React.JSX.Element
  content?: ReactNode
  /** The delay before the tooltip opens and closes. A single number is used for both. */
  delay?: Delay
  disabled?: boolean
  fallbackPlacements?: Placement[]
  onActivate?: (props: {activeElement: HTMLElement | null}) => void
  padding?: Responsive<number>
  placement?: Placement
  /** Popups render in place, in the top layer, so there is nothing to portal. */
  portal?: boolean | string
  radius?: number | number[]
  ref?: Ref<HTMLDivElement>
  scheme?: 'light' | 'dark'
  shadow?: number | number[]
  zOffset?: number | number[]
}

/**
 * Same props as v4's `Tooltip`: `content` shows on hover and focus of `children`. The UI SDK opens
 * the next tooltip at once while another is open, so the delay group needs no provider.
 */
export function Tooltip(props: TooltipProps) {
  const {
    animate,
    arrow,
    boundaryElement: _boundaryElement,
    children,
    className,
    content,
    delay,
    disabled,
    fallbackPlacements: _fallbackPlacements,
    onActivate,
    padding = 2,
    placement = 'bottom',
    portal: _portal,
    radius: _radius,
    scheme,
    shadow: _shadow,
    style,
    xstyle,
    zOffset,
    ...rest
  } = props
  const {align, side} = parsePlacement(placement)
  const openDelay = typeof delay === 'number' ? delay : delay?.open
  const closeDelay = typeof delay === 'number' ? delay : delay?.close

  if (!children) return null

  const isDisabled = disabled || content === undefined || content === null || content === false

  return (
    <UiTooltip closeDelay={closeDelay} delay={openDelay} disabled={isDisabled}>
      <TooltipTrigger render={children} />
      {isDisabled ? null : (
        <TooltipContent
          {...rest}
          {...sx(
            [
              styles.content,
              shared.surfaceVars,
              animate && shared.popupMotion,
              scheme === 'dark' && styles.dark,
              scheme === 'light' && styles.light,
              paddingStyles(padding),
              xstyle,
            ],
            className,
            style,
          )}
          align={align}
          side={side}
          sideOffset={4}
        >
          {(state) => (
            <>
              <Layer
                {...sx(styles.contents)}
                onActivate={onActivate}
                open={state.open}
                zOffset={zOffset}
              >
                {content}
              </Layer>
              {arrow ? <TooltipArrow {...sx(styles.arrow)} /> : null}
            </>
          )}
        </TooltipContent>
      )}
    </UiTooltip>
  )
}

/** @public */
export interface TooltipDelayGroupContextValue {
  setIsGroupActive: (nextState: boolean | ((current: boolean) => boolean), delay?: number) => void
  setOpenTooltipId: (nextId: string | null, delay?: number) => void
  openDelay: number
  closeDelay: number
  openTooltipId: string | null
}

/** @public */
export const TooltipDelayGroupContext = createContext<TooltipDelayGroupContextValue | null>(null)

/** @public */
export interface TooltipDelayGroupProviderProps {
  children?: ReactNode
  delay: Delay
}

/**
 * v4 groups tooltips so the next opens at once after the first. The UI SDK does that on its own
 * for every tooltip, so the provider only renders its children.
 */
export function TooltipDelayGroupProvider(props: TooltipDelayGroupProviderProps) {
  return props.children
}

/** @public */
export function useTooltipDelayGroup(): TooltipDelayGroupContextValue | null {
  return use(TooltipDelayGroupContext)
}
