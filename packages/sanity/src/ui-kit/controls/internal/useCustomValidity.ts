import {type RefObject, useEffect} from 'react'

/**
 * Keeps the element's constraint validation message in sync with `customValidity`, so `:invalid`
 * styling and form validation follow it. An empty message clears the error.
 * @internal
 */
export function useCustomValidity(
  ref: RefObject<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null>,
  customValidity: string | undefined,
): void {
  useEffect(() => {
    ref.current?.setCustomValidity(customValidity || '')
  }, [customValidity, ref])
}
