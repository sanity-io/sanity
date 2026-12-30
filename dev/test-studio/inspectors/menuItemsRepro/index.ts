import {ClockIcon} from '@sanity/icons/Clock'
import {useSyncExternalStore} from 'react'
import {defineDocumentInspector} from 'sanity'

import {createReproInspectorComponent} from './ReproInspector'
import {tickingStore} from './tickingStore'

/**
 * `useMenuItem` is optional. Registered first, this inspector checks that the menu items of the
 * inspectors after it keep their own title, icon and hotkey.
 */
export const noMenuItemInspector = defineDocumentInspector({
  name: 'no-menu-item',
  component: createReproInspectorComponent('inspector without a menu item'),
})

/**
 * Its menu item title changes every second while the "Start ticking inspector" document action is
 * on, so the components that render on a change to an inspector's menu item can be profiled.
 */
export const tickingInspector = defineDocumentInspector({
  name: 'ticking',
  useMenuItem: () => {
    const {tick} = useSyncExternalStore(tickingStore.subscribe, tickingStore.getSnapshot)
    return {
      icon: ClockIcon,
      title: `Ticking inspector (${tick})`,
      hotkeys: ['Ctrl', 'Alt', 'K'],
    }
  },
  component: createReproInspectorComponent('ticking inspector'),
})
