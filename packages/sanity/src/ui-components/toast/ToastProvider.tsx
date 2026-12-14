import {isValidElement, type ReactNode, useLayoutEffect, useMemo, useRef} from 'react'
import {ToastContext, type ToastContextValue, type ToastParams} from 'sanity/_singletons'
import {Toaster, type ToastParams as ToasterParams, useToast as useToaster} from 'ui5'

const TONES = {
  error: 'critical',
  warning: 'caution',
  success: 'positive',
  info: 'neutral',
} as const satisfies Record<NonNullable<ToastParams['status']>, ToasterParams['tone']>

/**
 * The text of a node, for a toast title. `<Translate>` elements resolve through their own `t`
 * (markup tags dropped); other elements contribute the text of their children.
 */
function nodeText(node: ReactNode): string {
  if (node === null || node === undefined || typeof node === 'boolean') return ''
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(nodeText).join('')
  if (
    !isValidElement<{children?: ReactNode; i18nKey?: string; t?: unknown; values?: unknown}>(node)
  ) {
    return ''
  }
  const {children, i18nKey, t, values} = node.props
  if (typeof t === 'function' && typeof i18nKey === 'string') {
    return String(t(i18nKey, values)).replace(/<[^>]*>/g, '')
  }
  return nodeText(children)
}

/**
 * `@sanity/ui` 5 types `title` and `description` as strings: its screen reader announcement and
 * the dismiss button's label interpolate them, so a node there reads as `[object Object]`. Titles
 * are passed as text for that reason. Descriptions stay nodes, because studio descriptions carry
 * markup and links that text would lose; their announcement is the remaining v5 gap.
 */
function toToasterParams({
  description,
  status,
  title,
  ...rest
}: ToastParams): ToasterParams & {title: string} {
  return {
    ...rest,
    title: typeof title === 'string' ? title : nodeText(title),
    description: description as string | undefined,
    tone: status ? TONES[status] : undefined,
  }
}

function ToastBridge({children}: {children: ReactNode}) {
  const toaster = useToaster()
  // The `push` of `@sanity/ui` 5 is a new function on every render of the Toaster, which is every
  // change of its toasts. Studio code puts `push` in dependency arrays, so hand out one that
  // calls the latest.
  const pushRef = useRef(toaster.push)
  useLayoutEffect(() => {
    pushRef.current = toaster.push
  })
  const value = useMemo<ToastContextValue>(
    () => ({push: (params) => pushRef.current(toToasterParams(params))}),
    [],
  )
  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>
}

/** @internal */
export function ToastProvider({children}: {children?: ReactNode}) {
  return (
    <Toaster>
      <ToastBridge>{children}</ToastBridge>
    </Toaster>
  )
}
