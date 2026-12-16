import {PlayIcon} from '@sanity/icons/Play'
import {StopIcon} from '@sanity/icons/Stop'
import {useSyncExternalStore} from 'react'
import {type DocumentActionComponent, type DocumentActionDescription} from 'sanity'

import {tickingStore} from '../../inspectors/menuItemsRepro/tickingStore'

/** Starts and stops the ticking inspector, whose menu item title then changes every second. */
export const useTickingInspectorAction: DocumentActionComponent = () => {
  // Reads only `running`, so a tick doesn't render this hook again
  const running = useSyncExternalStore(
    tickingStore.subscribe,
    () => tickingStore.getSnapshot().running,
  )

  return {
    icon: running ? StopIcon : PlayIcon,
    label: running ? 'Stop ticking inspector' : 'Start ticking inspector',
    onHandle: tickingStore.toggle,
    tone: 'neutral',
  } satisfies DocumentActionDescription
}

useTickingInspectorAction.displayName = 'TickingInspectorAction'
