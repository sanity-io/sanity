import {type ReactNode} from 'react'
import {createPortal} from 'react-dom'

import {useTabDrawerSlot} from '../store/VisionActorContext'

/**
 * Renders one of the active tab's tools into the sidebar's drawer (see `TabDrawerSlot`). Tooltips
 * and menus inside it open in the browser's top layer, where the drawer's scrolling cannot clip
 * them.
 */
export function TabDrawerPortal({children}: {children: ReactNode}) {
  const {element} = useTabDrawerSlot()
  return createPortal(children, element)
}
