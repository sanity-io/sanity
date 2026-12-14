import {isHotkey} from 'is-hotkey-esm'
import {useCallback} from 'react'

import {useGlobalKeyDown} from '../../../../../astryx'
import {useOptionalLayer} from '../../../../../astryx/layer/useLayer'
import {GLOBAL_SEARCH_KEY} from '../constants'

const isSearchHotKey = isHotkey(`mod+${GLOBAL_SEARCH_KEY}`)
const isEscape = isHotkey('escape')

/**
 * This hook binds a global shortcut combination, as well as the ESC key, to open / close callbacks.
 *
 * It will prevent the ESC key from firing `onClose` callbacks if it's not the top most layer
 * (i.e. if a nested dialog is mounted).
 */
export function useSearchHotkeys({
  open,
  onClose,
  onOpen,
}: {
  open: boolean
  onClose?: () => void
  onOpen?: () => void
}): void {
  // Without a layer around the search nothing is stacked on it, so it is the top one
  const isTopLayer = useOptionalLayer()?.isTopLayer ?? true

  const handleClose = useCallback(() => {
    onClose?.()
  }, [onClose])

  const handleGlobalKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (isSearchHotKey(event)) {
        event.preventDefault()
        if (open) {
          handleClose()
        } else {
          onOpen?.()
        }
      }
      if (isEscape(event) && open && isTopLayer) {
        handleClose()
      }
    },
    [handleClose, isTopLayer, open, onOpen],
  )

  useGlobalKeyDown(handleGlobalKeyDown)
}
