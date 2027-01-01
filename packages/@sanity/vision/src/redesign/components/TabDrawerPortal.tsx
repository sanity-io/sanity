import {type ReactNode} from 'react'
import {createPortal} from 'react-dom'

import {useTabDrawerSlot} from '../store/VisionActorContext'

/**
 * Renders one of the active tab's tools into the sidebar's drawer (see `TabDrawerSlot`). Tooltips
 * and menus in it open in the top layer, so the drawer's scrolling does not clip them.
 */
export function TabDrawerPortal({children}: {children: ReactNode}) {
  const {element} = useTabDrawerSlot()
  return element ? createPortal(children, element) : null
}
