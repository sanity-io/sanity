import {installFakeMatchMedia} from '../../hooks/__tests__/fakeMatchMedia'
import {_resetMediaIndexStore} from '../../hooks/useMediaIndex'

/**
 * Makes `window.matchMedia` answer the viewport queries of `useMediaIndex()` for a viewport of
 * `width` pixels. Returns a function that resizes the viewport and notifies the listeners.
 */
export function mockViewport(initialWidth: number): (width: number) => void {
  _resetMediaIndexStore()
  const media = installFakeMatchMedia({width: initialWidth})
  return (width) => media.set({width})
}
