import {Box, Flex, type Placement, Text} from '@sanity/ui'
import {clsx} from 'clsx'
import {
  cloneElement,
  type ComponentProps,
  type FocusEvent,
  isValidElement,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
  type RefAttributes,
  type SyntheticEvent,
  use,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useState,
} from 'react'
import {createPortal} from 'react-dom'
import {TooltipDelayGroupContext} from 'sanity/_singletons'

import {Hotkeys} from '../../core/components/Hotkeys'
import {composeRefs} from '../hooks/composeRefs'
import {usePortal} from '../portal/usePortal'
import {toneClassName} from '../tones/tones'
import {TOOLTIP_OPEN_DELAY} from './constants'
import {tooltip} from './Tooltip.css'

/** @internal */
export type TooltipProps = {
  /** The element the tooltip describes. It must take event handler props. */
  children?: ReactElement
  content?: ReactNode
  /** Keys shown as keycaps after a `string` `content`. */
  hotkeys?: string[]
  /** Keeps the tooltip from opening, without remounting the trigger. */
  disabled?: boolean
  /** Where the tooltip sits relative to the trigger. The browser flips it when it would overflow. */
  placement?: Placement
  /** No effect. The tooltip renders in the browser's top layer. */
  portal?: boolean | string
  /** No effect. CSS `position-try-fallbacks` flips the tooltip. */
  fallbackPlacements?: Placement[]
  /** No effect. The tooltip always fades in. */
  animate?: boolean
  /** No effect. The viewport is the boundary. */
  boundaryElement?: HTMLElement | null
  /** No effect. Every tooltip waits the shared open delay, or none in a delay group. */
  delay?: number | {open?: number; close?: number}
  /** No effect. A tooltip never takes the pointer. */
  modal?: boolean
  /** No effect. */
  zOffset?: number
  /** No effect. */
  scheme?: string
} & Omit<ComponentProps<'div'>, 'children' | 'content' | 'ref'>

const POPOVER_HINT = 'hint'
const DISABLED_CONTROL = '[aria-disabled="true"], :disabled'

/** Adds an id to a space separated list of ids, once. */
function mergeIds(existing: unknown, id: string | undefined): string | undefined {
  const ids = typeof existing === 'string' ? existing.split(/\s+/).filter(Boolean) : []
  if (id && !ids.includes(id)) ids.push(id)
  return ids.length > 0 ? ids.join(' ') : undefined
}

const FOCUSABLE_CONTROL = 'button, a[href], input, select, textarea, [tabindex]'

/** Runs `own` after the handler the trigger element already had, if any. */
function chain<E extends SyntheticEvent<HTMLElement>>(
  own: (event: E) => void,
  existing: unknown,
): (event: E) => void {
  if (typeof existing !== 'function') return own
  return (event) => {
    existing(event)
    own(event)
  }
}

/**
 * Customized tooltip with limited layout options and support for showing hotkeys. It opens on
 * hover (after a shared delay) and on keyboard focus, over the native `popover="hint"` element
 * and CSS anchor positioning, and works on any trigger element. `@sanity/ui` 5's own `Tooltip`
 * opens through `interestfor`, which only a `<button>` or `<a href>` can take.
 *
 * In just about all cases, its strongly recommended that you pass a string to the `content` prop.
 * This helps simplify i18n and encourages short and concise.
 *
 * Passing ReactNode values to `content` is supported, but discouraged.
 *
 * @internal
 */
export function Tooltip(props: TooltipProps & RefAttributes<HTMLDivElement>) {
  const {
    children,
    className,
    content,
    disabled,
    hotkeys,
    placement = 'bottom',
    ref,
    style,
    // Props with no effect on the native tooltip, kept so existing call sites still type-check
    animate: _animate,
    boundaryElement: _boundaryElement,
    delay: _delay,
    fallbackPlacements: _fallbackPlacements,
    modal: _modal,
    portal: _portal,
    scheme: _scheme,
    zOffset: _zOffset,
    ...rest
  } = props

  const id = useId()
  const anchorName = `--sanity-tooltip-${id.replaceAll(/[^\w-]/g, '')}`
  const group = use(TooltipDelayGroupContext)
  const {element: portalElement} = usePortal()
  /** The trigger element the pointer or keyboard focus is on, until it leaves or is pressed. */
  const [engaged, setEngaged] = useState<HTMLElement | null>(null)
  /** The element inside the trigger that took the focus: the one the description belongs to. */
  const [focusedControl, setFocusedControl] = useState<Element | null>(null)
  const [open, setOpen] = useState(false)
  const canOpen = Boolean(content) && !disabled
  const trigger = canOpen ? engaged : null
  const visible = open && trigger !== null

  useEffect(() => {
    if (!trigger) return undefined
    const timer = setTimeout(() => setOpen(true), group?.getOpenDelay() ?? TOOLTIP_OPEN_DELAY)
    return () => clearTimeout(timer)
  }, [group, trigger])

  useEffect(() => {
    if (!visible) return undefined
    group?.notifyOpen()
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setEngaged(null)
      setOpen(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      group?.notifyClose()
    }
  }, [group, visible])

  // The trigger can also anchor a popover or menu: add to its anchor names, and put back what was
  // there on close
  useLayoutEffect(() => {
    if (!visible) return undefined
    const previous = trigger.style.getPropertyValue('anchor-name')
    const names = previous && previous !== 'none' ? `${previous}, ${anchorName}` : anchorName
    trigger.style.setProperty('anchor-name', names)
    return () => {
      if (previous) trigger.style.setProperty('anchor-name', previous)
      else trigger.style.removeProperty('anchor-name')
    }
  }, [anchorName, trigger, visible])

  // The description belongs to the control that has the focus. Where the trigger is a wrapper
  // around it (the span of a `Button` with a tooltip, a row with a button in it), the control gets
  // the id as well.
  useLayoutEffect(() => {
    if (!visible) return undefined
    const control =
      focusedControl && focusedControl !== trigger && trigger.contains(focusedControl)
        ? focusedControl
        : trigger.matches(FOCUSABLE_CONTROL)
          ? null
          : trigger.querySelector(FOCUSABLE_CONTROL)
    if (!control) return undefined
    const before = control.getAttribute('aria-describedby')
    control.setAttribute('aria-describedby', mergeIds(before, id) ?? id)
    return () => {
      const ids = (control.getAttribute('aria-describedby') ?? '')
        .split(/\s+/)
        .filter((item) => item && item !== id)
      if (ids.length > 0) control.setAttribute('aria-describedby', ids.join(' '))
      else control.removeAttribute('aria-describedby')
    }
  }, [focusedControl, id, trigger, visible])

  const tooltipRef = useMemo(
    () =>
      composeRefs<HTMLDivElement>((node) => {
        if (node && !node.matches(':popover-open')) {
          node.showPopover()
        }
      }, ref),
    [ref],
  )

  if (!isValidElement<Record<string, unknown>>(children)) return null

  const disengage = () => {
    setEngaged(null)
    setFocusedControl(null)
    setOpen(false)
  }

  const childProps = children.props
  const triggerProps: Record<string, unknown> = {
    'aria-describedby': mergeIds(childProps['aria-describedby'], visible ? id : undefined),
    'onPointerEnter': chain((event: PointerEvent<HTMLElement>) => {
      if (event.pointerType !== 'touch') setEngaged(event.currentTarget)
    }, childProps.onPointerEnter),
    'onPointerLeave': chain(disengage, childProps.onPointerLeave),
    // A control that is disabled keeps its tooltip, which says why
    'onPointerDown': chain((event: PointerEvent<HTMLElement>) => {
      if (event.target instanceof Element && event.target.closest(DISABLED_CONTROL)) return
      disengage()
    }, childProps.onPointerDown),
    // The focused element may sit inside the trigger (a button in the span that carries a tooltip
    // for a disabled control), and it is the one that is `:focus-visible`
    'onFocus': chain((event: FocusEvent<HTMLElement>) => {
      const focused = event.target instanceof Element ? event.target : event.currentTarget
      if (!focused.matches(':focus-visible')) return
      setEngaged(event.currentTarget)
      setFocusedControl(focused)
    }, childProps.onFocus),
    'onBlur': chain(disengage, childProps.onBlur),
  }

  return (
    <>
      {cloneElement(children, triggerProps)}
      {visible &&
        portalElement &&
        createPortal(
          <Box
            data-ui="Tooltip"
            {...rest}
            className={clsx(
              tooltip,
              toneClassName('default'),
              `sui-placement-${placement}`,
              className,
            )}
            id={id}
            padding={typeof content === 'string' ? 1 : 2}
            popover={POPOVER_HINT}
            radius={2}
            ref={tooltipRef}
            role="tooltip"
            shadow={2}
            style={{...style, positionAnchor: anchorName}}
          >
            {typeof content === 'string' ? (
              <Flex alignItems="center">
                <Box flexBasis="0%" flexGrow={1} padding={1}>
                  <Text size={1} as="div" trim={true}>
                    {content}
                  </Text>
                </Box>
                {hotkeys && (
                  <Box flexBasis="auto" flexGrow={0} flexShrink={0}>
                    <Hotkeys keys={hotkeys} />
                  </Box>
                )}
              </Flex>
            ) : (
              content
            )}
          </Box>,
          portalElement,
        )}
    </>
  )
}
