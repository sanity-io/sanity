import {type Ref, useEffect, useMemo, useState} from 'react'

import {composeRefs} from '../../../ui-components/hooks/composeRefs'

type ValidatableElement = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement

/**
 * Sets `message` as the custom validity of the form control `ref` points to, for the controls
 * `@sanity/ui` 5 has no `customValidity` prop on. Returns the ref to put on the control.
 *
 * @internal
 */
export function useCustomValidity<T extends ValidatableElement>(
  ref: Ref<T> | undefined,
  message: string | undefined,
): (node: T | null) => void {
  const [element, setElement] = useState<T | null>(null)
  const composedRef = useMemo(() => composeRefs<T>(ref, setElement), [ref])

  useEffect(() => {
    element?.setCustomValidity(message || '')
  }, [element, message])

  return composedRef
}
