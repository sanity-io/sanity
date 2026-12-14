import {type ReactNode} from 'react'
import {createPortal} from 'react-dom'

import {useTabDrawerSlot} from '../store/VisionActorContext'

/**
 * Renders one of the active tab's tools into the sidebar's drawer (see `TabDrawerSlot`). Inside
 * it, tooltips and menus open in the top layer rather than inside the drawer, whose scrolling
 * would clip them.
 */
export function TabDrawerPortal({children}: {children: ReactNode}) {
  const {element} = useTabDrawerSlot()
  return createPortal(children, element)
}
