import {
  cloneElement,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
  type Ref,
  useEffect,
  useRef,
  useState,
} from 'react'
import {Flex, Hotkeys, PressArea, Text, Tooltip, type TooltipProps} from 'ui5'

import {cx} from '../util/cx'
import * as styles from './redesign.module.css'
import * as themeStyles from './themeTokens.module.css'

export type VisionTooltipProps = Omit<TooltipProps, 'content'> & {
  /** A label, laid out like Studio's own tooltips, or richer content */
  content: ReactNode
  /**
   * Keys of the control's shortcut, already named for the platform (`VISION_SHORTCUTS`), shown
   * as keycaps after a string `content`
   */
  hotkeys?: string[]
  /**
   * Keeps the tooltip from opening. The tooltip stays rendered, so the trigger it wraps is not
   * remounted (and does not lose focus or a drag in progress) when this changes.
   */
  disabled?: boolean
  /** Set by a `Popover` that wraps this tooltip, for the trigger they share */
  triggerProps?: Record<string, unknown>
}

/**
 * The redesign's tooltip: a label in small trimmed text, and any hotkeys inline after it. Its
 * trigger must render a `<button>` or an `<a href>`: wrap anything else in a `PressArea`.
 */
export function VisionTooltip(props: VisionTooltipProps) {
  const {children, className, content, disabled, hotkeys, triggerProps, ...rest} = props
  return (
    <Tooltip
      className={cx(themeStyles.themeTokens, className)}
      content={
        disabled ? null : typeof content === 'string' ? (
          <Flex alignItems="center" gap={2}>
            <Text as="div" size={1} trim={true}>
              {content}
            </Text>
            {hotkeys && <Hotkeys keys={hotkeys} />}
          </Flex>
        ) : (
          content
        )
      }
      {...rest}
    >
      <TooltipTrigger disabled={disabled} forwarded={triggerProps}>
        {children}
      </TooltipTrigger>
    </Tooltip>
  )
}

VisionTooltip.forwardsTriggerProps = true

type TriggerElement = ReactElement<Record<string, unknown> & {ref?: Ref<HTMLElement>}>

type Handler = (...args: unknown[]) => void

function isHandler(key: string, value: unknown): value is Handler {
  return /^on[A-Z]/.test(key) && typeof value === 'function'
}

function chain(first: unknown, second: Handler): Handler {
  if (typeof first !== 'function') return second
  return (...args) => {
    first(...args)
    second(...args)
  }
}

/** The props `cloneElement` sets on a trigger, merged as Sanity UI 5's own tooltips merge them */
function mergeTriggerProps(
  childProps: Record<string, unknown>,
  forwarded?: Record<string, unknown>,
  own?: Record<string, unknown>,
): Record<string, unknown> {
  const result: Record<string, unknown> = {}
  for (const source of [forwarded, own]) {
    for (const [key, value] of Object.entries(source ?? {})) {
      if (key === 'style') continue
      if (isHandler(key, value)) result[key] = chain(result[key], value)
      else if (value !== undefined) result[key] = value
    }
  }
  result.style = {
    ...(childProps.style as object),
    ...(forwarded?.style as object),
    ...(own?.style as object),
  }
  for (const [key, value] of Object.entries(childProps)) {
    if (isHandler(key, value)) result[key] = chain(result[key], value)
  }
  return result
}

function syncInterest(node: HTMLElement, target: string | undefined) {
  const previous = node.getAttribute('interestfor')
  if (typeof target === 'string') {
    node.setAttribute('interestfor', target)
    if (previous !== target) showIfAlreadyInside(node, target)
  } else if (previous) {
    node.removeAttribute('interestfor')
    const tip = document.getElementById(previous)
    if (tip && isPopoverOpen(tip)) tip.hidePopover()
    clearCloseIfLeft(node)
  }
}

function assignRef(ref: unknown, node: HTMLElement | null) {
  if (typeof ref === 'function') ref(node)
  else if (ref && typeof ref === 'object') (ref as {current: HTMLElement | null}).current = node
}

/**
 * The ui5 tooltip's click calls `element.hidePopover()` to dismiss itself, and that call runs
 * before the control's own click. Where the Popover API is missing, `hidePopover` is not a
 * function, so the call throws and the control's click never runs. Nothing can open the tooltip
 * there either, so the dismiss handler has nothing to do.
 */
function triggerPropsForBrowser(triggerProps?: Record<string, unknown>) {
  if (!triggerProps || typeof HTMLElement.prototype.hidePopover === 'function') return triggerProps
  const rest = {...triggerProps}
  delete rest.onClick
  return rest
}

/**
 * A browser without the Popover API, like Firefox before 125, has no `:popover-open` either, and
 * `matches()` throws on a selector it cannot parse. Such a tooltip never opens, so it is never open.
 */
function isPopoverOpen(tip: HTMLElement) {
  return typeof tip.showPopover === 'function' && tip.matches(':popover-open')
}

const closeIfLeft = new WeakMap<HTMLElement, (event: Event) => void>()

function clearCloseIfLeft(node: HTMLElement) {
  const close = closeIfLeft.get(node)
  if (!close) return
  node.removeEventListener('pointerleave', close)
  node.removeEventListener('focusout', close)
  closeIfLeft.delete(node)
}

/**
 * `interestfor` starts interest on the enter or focus that finds it already set. Enabling a
 * tooltip while the pointer or focus is already on its trigger, which is how a result action
 * arms on that first hover, would otherwise leave it closed until the next enter. Open it, and
 * close it once both have left: a manual open is not interest, so leaving does not close it.
 */
function showIfAlreadyInside(node: HTMLElement, id: string) {
  if (!node.matches(':hover') && document.activeElement !== node) return
  const tip = document.getElementById(id)
  if (!(tip instanceof HTMLElement) || !tip.isConnected) return
  if (typeof tip.showPopover !== 'function' || isPopoverOpen(tip)) return
  tip.showPopover({source: node})
  clearCloseIfLeft(node)
  const close = (event: Event) => {
    const next = event instanceof FocusEvent ? event.relatedTarget : null
    const stillFocused =
      next instanceof Node ? node === next || node.contains(next) : document.activeElement === node
    const stillHovered = event.type === 'pointerleave' ? false : node.matches(':hover')
    if (stillFocused || stillHovered) return
    if (isPopoverOpen(tip)) tip.hidePopover()
    clearCloseIfLeft(node)
  }
  closeIfLeft.set(node, close)
  node.addEventListener('pointerleave', close)
  node.addEventListener('focusout', close)
}

interface TriggerBinding {
  childRef: unknown
  mergedRef: unknown
  target: string | undefined
  node: HTMLElement | null
}

/** Latest trigger props for a callback that must keep one identity for the life of the trigger. */
const triggerBindings = new WeakMap<(node: HTMLElement | null) => void, TriggerBinding>()

/**
 * A trigger ref whose identity never changes. React treats a new callback as a new ref and
 * calls the previous one with `null`, which drops the child's ref and ui5's trigger ref on a
 * label change such as Copy to Copied. `useCallback` cannot hold `childRef` or `mergedRef`:
 * the compiler rejects both as dependencies that may be mutated later.
 */
function useStableTriggerRef(
  childRef: unknown,
  mergedRef: unknown,
  target: string | undefined,
): (node: HTMLElement | null) => void {
  const [attachTrigger] = useState(() => {
    const attach = (node: HTMLElement | null) => {
      const binding = triggerBindings.get(attach)
      if (!binding) return
      if (binding.node && binding.node !== node) clearCloseIfLeft(binding.node)
      binding.node = node
      if (node) syncInterest(node, binding.target)
      assignRef(binding.childRef, node)
      assignRef(binding.mergedRef, node)
    }
    triggerBindings.set(attach, {childRef, mergedRef, target, node: null})
    return attach
  })
  useEffect(() => {
    const binding = triggerBindings.get(attachTrigger)
    if (!binding) return
    const previousChild = binding.childRef
    const previousMerged = binding.mergedRef
    const previousTarget = binding.target
    binding.childRef = childRef
    binding.mergedRef = mergedRef
    binding.target = target
    const node = binding.node
    if (!node) return
    if (previousTarget !== target) syncInterest(node, target)
    if (previousChild !== childRef) {
      assignRef(previousChild, null)
      assignRef(childRef, node)
    }
    if (previousMerged !== mergedRef) {
      assignRef(previousMerged, null)
      assignRef(mergedRef, node)
    }
  }, [attachTrigger, childRef, mergedRef, target])
  return attachTrigger
}

/**
 * Puts the tooltip's trigger props on its trigger. `interestfor` is set on the DOM node rather
 * than passed as a prop: Sanity UI 3 buttons are styled components, which pass it on to the
 * DOM but report it as an unknown prop. A disabled tooltip's trigger gets no `interestfor`, so
 * nothing can open it.
 */
function TooltipTrigger({
  children,
  disabled,
  forwarded,
  triggerProps,
}: {
  children: TriggerElement
  disabled?: boolean
  forwarded?: Record<string, unknown>
  triggerProps?: Record<string, unknown>
}) {
  const safeTriggerProps = triggerPropsForBrowser(triggerProps)
  const {
    interestfor,
    ref: mergedRef,
    ...props
  } = mergeTriggerProps(children.props, forwarded, safeTriggerProps)
  const target = !disabled && typeof interestfor === 'string' ? interestfor : undefined
  const attachTrigger = useStableTriggerRef(children.props.ref, mergedRef, target)
  const childType = children.type as {forwardsTriggerProps?: boolean}
  const forwardsTriggerProps = childType.forwardsTriggerProps === true
  const armedTrigger = useRef<{node: HTMLElement; target: string} | null>(null)
  // A child that forwards trigger props, such as the menu's Popover, puts `interestfor` on the
  // button itself. The stable ref never sees that node, so restoring it while the pointer or
  // focus is already there would not open the tooltip.
  useEffect(() => {
    if (!forwardsTriggerProps) return
    const previous = armedTrigger.current
    if (typeof target !== 'string') {
      armedTrigger.current = null
      if (!previous) return
      clearCloseIfLeft(previous.node)
      const tip = document.getElementById(previous.target)
      if (tip && isPopoverOpen(tip)) tip.hidePopover()
      return
    }
    const node = document.querySelector<HTMLElement>(`[interestfor="${CSS.escape(target)}"]`)
    if (!(node instanceof HTMLElement)) return
    armedTrigger.current = {node, target}
    if (previous?.node === node && previous.target === target) return
    showIfAlreadyInside(node, target)
  }, [armedTrigger, forwardsTriggerProps, target])

  if (forwardsTriggerProps) {
    const forwardedProps = mergeTriggerProps({}, forwarded, safeTriggerProps)
    if (disabled) delete forwardedProps.interestfor
    return cloneElement(children, {triggerProps: forwardedProps})
  }
  return cloneElement(children, {...props, ref: attachTrigger})
}

TooltipTrigger.forwardsTriggerProps = true

/**
 * The trigger of a tooltip on something that is not a control, like a status icon. A tooltip
 * opens from a button, so this is one, which also puts the explanation in the tab order.
 */
export function VisionTooltipTarget({
  className,
  tone,
  ...props
}: ComponentProps<'button'> & {tone?: 'critical'}) {
  return (
    <PressArea
      className={cx(
        styles.tooltipTarget,
        tone === 'critical' && styles.tooltipTargetCritical,
        className,
      )}
      type="button"
      {...props}
    />
  )
}
