import {useCallback, useState} from 'react'

/**
 * Keeps the content of a closed overlay mounted but hidden, as `@sanity/ui` does, from the first
 * render: render it under `<Activity mode={mode}>` and pass `onOpenChangeComplete` to the Base UI
 * root. The content stays visible while the overlay plays its exit transition, so that the
 * transition is not cut short, and is hidden once Base UI reports it has finished. A hidden
 * `Activity` runs the cleanup of every effect below it, so a closed overlay holds no listeners.
 *
 * @internal
 */
export function useOverlayVisibility(open: boolean): {
  mode: 'visible' | 'hidden'
  onOpenChangeComplete: (open: boolean) => void
} {
  const [shown, setShown] = useState(open)
  if (open && !shown) setShown(true)

  const onOpenChangeComplete = useCallback((nextOpen: boolean) => {
    if (!nextOpen) setShown(false)
  }, [])

  return {mode: open || shown ? 'visible' : 'hidden', onOpenChangeComplete}
}
