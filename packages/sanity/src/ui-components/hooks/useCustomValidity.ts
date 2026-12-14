import {type Ref, useCallback, useImperativeHandle, useRef} from 'react'

type ValidatableElement = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement

/**
 * Sets a native custom validity message on a form control (a text input, a radio, a select or a
 * text area), and forwards the element to `ref`. An empty or missing message clears it.
 *
 * The message is set when the element attaches and again whenever the message changes, so an
 * element React replaces keeps its validity. The forwarded handle follows the current element.
 *
 * @internal
 */
export function useCustomValidity<T extends ValidatableElement>(
  customValidity: string | undefined,
  ref: Ref<T> | undefined,
): (node: T | null) => void {
  const elementRef = useRef<T | null>(null)
  const message = customValidity || ''

  // Without dependencies, so the handle follows the element the ref callback attached last
  useImperativeHandle(ref, () => elementRef.current as T)

  return useCallback(
    (node: T | null) => {
      elementRef.current = node
      node?.setCustomValidity(message)
    },
    [message],
  )
}
