// C1 A's address row: whether it is open, and the element under the navbar it draws into. The menu
// row opens it, the navbar draws its container, and the perspective seam portals the row's chips into it.

import {useSyncExternalStore} from 'react'

interface RowState {
  shown: boolean
  target: HTMLElement | null
}

let state: RowState = {shown: false, target: null}
const listeners = new Set<() => void>()

function set(next: Partial<RowState>) {
  state = {...state, ...next}
  for (const listener of listeners) listener()
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useAddressRow(): RowState {
  return useSyncExternalStore(subscribe, () => state)
}

export const showAddressRow = (shown: boolean) => set({shown})
export const setAddressRowTarget = (target: HTMLElement | null) => {
  if (target !== state.target) set({target})
}
