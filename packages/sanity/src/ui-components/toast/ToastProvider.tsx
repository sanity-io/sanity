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
 * The text of a node when it is plain text all the way down (strings, numbers, and elements whose
 * children are plain text), or `null` when reducing it would lose something: a `<Translate>`, or a
 * component that renders its own text.
 */
function plainText(node: ReactNode): string | null {
  if (node === null || node === undefined || typeof node === 'boolean') return ''
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) {
    let text = ''
    for (const child of node) {
      const childText = plainText(child)
      if (childText === null) return null
      text += childText
    }
    return text
  }
  if (isValidElement<{children?: ReactNode}>(node) && typeof node.type === 'string') {
    return plainText(node.props.children)
  }
  return null
}

/**
 * `@sanity/ui` 5 types `title` and `description` as strings: its screen reader announcement and
 * the dismiss button's label interpolate them, so a node there reads as `[object Object]`. A title
 * that is plain text in markup is passed as that text. Other nodes (translations, components) and
 * descriptions stay nodes, so they render as written; their announcement is the remaining v5 gap.
 */
function toToasterParams({
  description,
  status,
  title,
  ...rest
}: ToastParams): ToasterParams & {title: string} {
  const titleText = typeof title === 'string' ? title : plainText(title)
  return {
    ...rest,
    title: titleText ?? (title as string),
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
