import {Toast} from '@base-ui/react/toast'
import {CloseIcon} from '@sanity/icons/Close'
import {clsx} from 'clsx'
import {
  type CSSProperties,
  type ReactNode,
  use,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from 'react'
import {ToastContext} from 'sanity/_singletons'

import {usePrefersReducedMotion} from '../hooks/usePrefersReducedMotion'
import {gapDefs, type GapProps, paddingDefs, type PaddingProps, resolveProps} from '../props'
import {LayerProvider, useLayer} from './layerContract'
import {
  body,
  closeBox,
  closeButton,
  content,
  description as descriptionClass,
  loadingBar,
  title as titleClass,
  toastBase,
  tone,
  viewport,
} from './Toast.css'
import {type ToastContextValue, type ToastParams, type ToastStatus} from './types'

/** What `push()` stores on a Base UI toast besides its title, description and status. */
interface ToastData {
  closable: boolean
  duration: number
  /** Position in the stack: the toast pushed (or re-pushed) last is the bottom one. */
  order: number
}

type ToastItem = Toast.Root.ToastObject<ToastData>
type ToastApi = Pick<ReturnType<typeof Toast.useToastManager<ToastData>>, 'add' | 'close'>

/** `push()` uses this duration for a toast pushed without one. */
const DEFAULT_DURATION = 5000
/** `push({id, duration: 0.01})` removes the toast with that `id`. */
const REMOVE_DURATION = 0.01
/** Durations from here are treated as "never": no loading bar and no auto-dismiss. */
const MAX_DURATION = 20736e5
/** The slide-in of a toast (`durations.slow`); the countdown starts once it has finished. */
const ENTER_DURATION_MS = 200

let toastId = 0

function generateToastId(): string {
  return String(toastId++)
}

/**
 * The seam between `useToast().push()` and the Base UI toast store. `push()` can run before the
 * store exists (a child's effect runs before the provider's), so calls wait in a queue until the
 * `ToastBridge` below connects.
 */
interface ToastController {
  push: ToastContextValue['push']
  connect: (api: ToastApi) => () => void
}

function createToastController(): ToastController {
  let api: ToastApi | null = null
  let queue: ((api: ToastApi) => void)[] = []
  let order = 0

  function run(job: (api: ToastApi) => void) {
    if (api) job(api)
    else queue.push(job)
  }

  return {
    push(params: ToastParams) {
      const id = params.id || generateToastId()
      // A falsy duration (`0`, `undefined`) means the default, as in @sanity/ui
      const duration = params.duration || DEFAULT_DURATION

      if (duration === REMOVE_DURATION) {
        run((current) => current.close(id))
        return id
      }

      const nextOrder = ++order
      // Every field is set, so that pushing an `id` again replaces the previous toast's params
      // instead of merging into them. `timeout: 0` hands the countdown to the toast itself.
      run((current) =>
        current.add({
          id,
          title: params.title,
          description: params.description,
          type: params.status,
          timeout: 0,
          data: {closable: Boolean(params.closable), duration, order: nextOrder},
        }),
      )
      return id
    },
    connect(next) {
      api = next
      const pending = queue
      queue = []
      for (const job of pending) job(next)
      return () => {
        if (api === next) api = null
      }
    },
  }
}

/** Hands the Base UI store to the controller. Rendered before `children`, so it connects first. */
function ToastBridge(props: {controller: ToastController}) {
  const {controller} = props
  const {add, close} = Toast.useToastManager<ToastData>()

  useLayoutEffect(() => controller.connect({add, close}), [add, close, controller])

  return null
}

const subscribeToNothing = () => () => {}
const getMounted = () => true
const getServerMounted = () => false

/** The toasts only render in the browser: nothing during `renderToString` or while hydrating. */
function useMounted(): boolean {
  return useSyncExternalStore(subscribeToNothing, getMounted, getServerMounted)
}

/**
 * The loading bar, and the timer that closes the toast once it has run out. A toast that is pushed
 * again gets a new `key`, which restarts both.
 */
function ToastCountdown(props: {
  active: boolean
  delay: number
  duration: number
  onElapsed: () => void
}) {
  const {active, delay, duration, onElapsed} = props
  const handleElapsed = useEffectEvent(onElapsed)

  useEffect(() => {
    if (!active) return undefined
    const timeout = setTimeout(() => handleElapsed(), delay + duration)
    return () => clearTimeout(timeout)
  }, [active, delay, duration])

  const style = {
    '--toast-duration': `${duration}ms`,
    '--toast-delay': `${delay}ms`,
  } as CSSProperties

  return <div className={loadingBar} data-ui="ToastLoadingBar" style={style} />
}

function ToastView(props: {toast: ToastItem; onDismiss: (id: string) => void}) {
  const {toast, onDismiss} = props
  const status: ToastStatus | undefined = isToastStatus(toast.type) ? toast.type : undefined
  const duration = toast.data?.duration ?? DEFAULT_DURATION
  const closable = toast.data?.closable ?? false
  const hasDuration = Boolean(duration) && Number.isFinite(duration) && duration < MAX_DURATION
  const isEnding = toast.transitionStatus === 'ending'
  const enterDelay = usePrefersReducedMotion() ? 0 : ENTER_DURATION_MS
  const {id, updateKey} = toast

  return (
    <Toast.Root
      className={clsx(toastBase, tone[status ?? 'default'])}
      data-has-duration={hasDuration ? '' : undefined}
      data-status={status}
      data-ui="Toast"
      role={status ? 'alert' : 'status'}
      swipeDirection={[]}
      tabIndex={-1}
      toast={toast}
    >
      <div className={body}>
        <div className={content}>
          <Toast.Title className={titleClass} render={<div />} />
          <Toast.Description className={descriptionClass} render={<div />} />
        </div>
        {closable ? (
          <div className={closeBox}>
            <Toast.Close aria-hidden={false} className={closeButton}>
              <CloseIcon />
            </Toast.Close>
          </div>
        ) : null}
      </div>
      {hasDuration ? (
        <ToastCountdown
          active={!isEnding}
          delay={enterDelay}
          duration={duration}
          key={updateKey}
          onElapsed={() => onDismiss(id)}
        />
      ) : null}
    </Toast.Root>
  )
}

function isToastStatus(value: string | undefined): value is ToastStatus {
  return value === 'info' || value === 'success' || value === 'warning' || value === 'error'
}

type ToastLayoutProps = Omit<ToastProviderProps, 'children' | 'zOffset'>

function ToastList(props: ToastLayoutProps) {
  const {gap = 3, padding = 4, ...paddingProps} = props
  const {toasts, close} = Toast.useToastManager<ToastData>()
  const {zIndex} = useLayer()

  const resolved = resolveProps(
    {className: viewport, gap, padding, ...paddingProps},
    {
      ...paddingDefs,
      ...gapDefs,
    },
  )

  const stacked = useMemo(
    () => toasts.toSorted((a, b) => (a.data?.order ?? 0) - (b.data?.order ?? 0)),
    [toasts],
  )

  return (
    <Toast.Viewport
      className={resolved.className}
      data-ui="ToastProvider"
      style={{...resolved.style, zIndex}}
    >
      {stacked.map((toast) => (
        <ToastView key={toast.id} onDismiss={close} toast={toast} />
      ))}
    </Toast.Viewport>
  )
}

/**
 * @public
 */
export interface ToastProviderProps extends PaddingProps, Pick<GapProps, 'gap'> {
  children?: ReactNode
  /** The layer offset of the toasts: above the layer the provider is in. */
  zOffset?: number | number[]
}

/**
 * Provides `useToast()` and renders the toasts it is asked to push, stacked in the bottom right
 * corner of the window.
 *
 * @public
 */
export function ToastProvider(props: ToastProviderProps) {
  const {children, zOffset = 1, ...layout} = props
  const [controller] = useState(createToastController)
  const mounted = useMounted()
  const value = useMemo<ToastContextValue>(
    () => ({version: 0, push: controller.push}),
    [controller],
  )

  return (
    <ToastContext value={value}>
      {/* No auto-dismiss (`timeout`) and no cap on the stack (`limit`) in Base UI: each toast runs its own countdown */}
      <Toast.Provider limit={Number.POSITIVE_INFINITY} timeout={0}>
        <ToastBridge controller={controller} />
        {children}
        {mounted ? (
          <LayerProvider zOffset={zOffset}>
            <ToastList {...layout} />
          </LayerProvider>
        ) : null}
      </Toast.Provider>
    </ToastContext>
  )
}

/**
 * Returns `push()`, which shows a toast.
 *
 * @public
 */
export function useToast(): ToastContextValue {
  const value = use(ToastContext)

  if (!value) throw new Error('useToast(): missing context value')
  if (value.version !== 0) throw new Error('useToast(): the context value is not compatible')

  return value
}
