import {type WebMcpStudioState} from '../types'

/** @internal */
export interface StudioStateStore {
  get: () => WebMcpStudioState
  set: (state: WebMcpStudioState) => void
}

/** @internal */
export const createStudioStateStore = (): StudioStateStore => {
  let current: WebMcpStudioState | undefined

  return {
    get: () => {
      if (!current) throw new Error('The Studio is not ready')
      return current
    },
    set: (state) => {
      current = state
    },
  }
}
