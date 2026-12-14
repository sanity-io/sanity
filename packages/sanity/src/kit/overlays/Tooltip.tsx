import {primitives, semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {mergeProps} from '@ui-sdk/react/primitive'
import {
  createTooltipController,
  Tooltip as UiTooltip,
  TooltipArrow,
  TooltipContent,
  TooltipTrigger,
} from '@ui-sdk/react/tooltip'
import {
  cloneElement,
  type FocusEvent,
  type HTMLProps,
  type ReactNode,
  type Ref,
  use,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react'
import {KitTooltipDelayGroupContext} from 'sanity/_singletons'

import {parsePlacement, type Placement} from '../interactive/placement'
import {paddingStyles, type Responsive} from '../interactive/responsive'
import {shared} from '../interactive/styles'
import {sx} from '../sx'
import {Layer} from './Layer'
import {usePopupContainer} from './Portal'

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

/** @internal */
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
  /**
   * Moves the tooltip's DOM node into the portal element (`true`) or a named one (a string), as in
   * v4. It is shown in the top layer wherever it sits. The content stays mounted while closed, to
   * name its trigger, so a node in place would also match queries scoped to the trigger's parent.
   */
  portal?: boolean | string
  radius?: number | number[]
  ref?: Ref<HTMLDivElement>
  scheme?: 'light' | 'dark'
  shadow?: number | number[]
  zOffset?: number | number[]
}

/**
 * A trigger that is a plain `span` or `div` wrapper (as around a disabled button) has no role to be
 * named, so the UI SDK would name it and the label would match the wrapper next to the control
 * inside it. It describes it instead.
 */
function isWrapperElement(element: React.JSX.Element): boolean {
  return element.type === 'span' || element.type === 'div'
}

/**
 * The UI SDK trigger is a button, so it gives the element it renders as `type="button"`. That is
 * right for a button, and turns an input, or a component that passes the prop on to one, into a
 * button. The type stays only when the trigger is a `button` element; a component sets its own
 * (the kit's `Button` defaults to `button`), and a plain input keeps being a text field.
 */
function triggerType(
  element: React.JSX.Element,
  props: Record<string, unknown>,
): Record<string, unknown> {
  if (element.type === 'button' || element.props.as === 'button') return props
  const {type: _type, ...others} = props
  return element.type === 'input' && element.props.type === undefined
    ? {...others, type: 'text'}
    : others
}

/**
 * Same props as v4's `Tooltip`: `content` shows on hover and focus of `children`. The UI SDK opens
 * the next tooltip at once while another is open, for every tooltip. Inside a
 * `TooltipDelayGroupProvider`, as in v4, the group's delay replaces the tooltip's own `delay`, and
 * the tooltip reports its open state to the group.
 * @internal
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
    portal,
    radius: _radius,
    scheme,
    shadow: _shadow,
    style,
    xstyle,
    zOffset,
    ...rest
  } = props
  const {align, side} = parsePlacement(placement)
  const container = usePopupContainer(portal)
  // The trigger is often a wrapper (a layout component around a button) with the focus on the
  // control inside it, not on the element the UI SDK listens on: it opens for the keyboard focus
  // of anything the trigger holds.
  const [controller] = useState(() => createTooltipController())
  const group = use(KitTooltipDelayGroupContext)
  const tooltipId = useId()
  const [focusTrigger, setFocusTrigger] = useState<HTMLElement | null>(null)
  const openDelay = group ? group.openDelay : typeof delay === 'number' ? delay : delay?.open
  const closeDelay = group ? group.closeDelay : typeof delay === 'number' ? delay : delay?.close

  // As in v4, a tooltip that keyboard focus opened closes when the pointer moves anywhere but over
  // its trigger, so a focus that code moved to the trigger (a dialog or drawer focusing its close
  // button) does not leave the tooltip open under a pointer that is somewhere else. A group's
  // tooltips close with the group.
  useEffect(() => {
    if (!focusTrigger || group) return
    const onMouseMove = (event: MouseEvent) => {
      const target = event.target
      if (target instanceof Node && focusTrigger.contains(target)) return
      controller.close()
    }
    window.addEventListener('mousemove', onMouseMove)
    return () => window.removeEventListener('mousemove', onMouseMove)
  }, [controller, focusTrigger, group])

  if (!children) return null

  const isDisabled = disabled || content === undefined || content === null || content === false

  return (
    <UiTooltip
      closeDelay={closeDelay}
      container={container}
      controller={controller}
      delay={openDelay}
      disabled={isDisabled}
      onOpenChange={(open, details) => {
        if (open) group?.setOpenTooltipId(tooltipId)
        else group?.releaseTooltipId?.(tooltipId)
        if (!open || details.reason !== 'trigger-focus') setFocusTrigger(null)
      }}
      type={isWrapperElement(children) ? 'description' : undefined}
    >
      <TooltipTrigger
        render={(triggerProps) =>
          cloneElement(
            children,
            mergeProps(triggerType(children, triggerProps), {
              ...children.props,
              onBlur: (event: FocusEvent<HTMLElement>) => {
                children.props.onBlur?.(event)
                if (!event.currentTarget.contains(event.relatedTarget)) controller.close()
              },
              onFocus: (event: FocusEvent<HTMLElement>) => {
                children.props.onFocus?.(event)
                if (event.target.matches(':focus-visible')) {
                  setFocusTrigger(event.currentTarget)
                  controller.setOpen(true, {event: event.nativeEvent, reason: 'trigger-focus'})
                }
              },
            }),
          )
        }
      />
      {isDisabled ? null : (
        <TooltipContent
          data-ui="Tooltip"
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
                xstyle={styles.contents}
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
  /**
   * Kept for v4's call sites and a no-op: the UI SDK opens the tooltip after another one at once,
   * for every tooltip, so no group state has to be switched on.
   */
  setIsGroupActive: (nextState: boolean | ((current: boolean) => boolean), delay?: number) => void
  /** Sets the open tooltip at once; the delay argument of v4's `setOpenTooltipId` is ignored. */
  setOpenTooltipId: (nextId: string | null, delay?: number) => void
  /** Clears the open tooltip, unless another one has taken over from the tooltip with this id. */
  releaseTooltipId?: (id: string) => void
  openDelay: number
  closeDelay: number
  openTooltipId: string | null
}

/** @public */
export interface TooltipDelayGroupProviderProps {
  children?: ReactNode
  delay: Delay
}

const NO_GROUP_ACTIVITY = () => {}

/**
 * Gives the tooltips inside it one delay, as v4 does: it replaces the `delay` of each of them, and
 * `useTooltipDelayGroup()` tells which one is open. The UI SDK opens the next tooltip at once after
 * another one for every tooltip, with or without a provider, so unlike v4's it has no timers.
 * @internal
 */
export function TooltipDelayGroupProvider(props: TooltipDelayGroupProviderProps) {
  const {children, delay} = props
  const [openTooltipId, setOpenTooltipId] = useState<string | null>(null)
  const openIdRef = useRef<string | null>(null)
  const openDelay = typeof delay === 'number' ? delay : (delay?.open ?? 0)
  const closeDelay = typeof delay === 'number' ? delay : (delay?.close ?? 0)

  const open = useCallback((nextId: string | null) => {
    openIdRef.current = nextId
    setOpenTooltipId(nextId)
  }, [])
  const release = useCallback(
    (id: string) => {
      if (openIdRef.current === id) open(null)
    },
    [open],
  )

  const value = useMemo<TooltipDelayGroupContextValue>(
    () => ({
      closeDelay,
      openDelay,
      openTooltipId,
      releaseTooltipId: release,
      setIsGroupActive: NO_GROUP_ACTIVITY,
      setOpenTooltipId: open,
    }),
    [closeDelay, open, openDelay, openTooltipId, release],
  )

  return <KitTooltipDelayGroupContext value={value}>{children}</KitTooltipDelayGroupContext>
}

/** @public */
export function useTooltipDelayGroup(): TooltipDelayGroupContextValue | null {
  return use(KitTooltipDelayGroupContext)
}
