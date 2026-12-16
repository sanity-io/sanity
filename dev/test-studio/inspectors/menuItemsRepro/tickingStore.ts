type Listener = () => void

interface TickingState {
  running: boolean
  tick: number
}

const TICK_INTERVAL_MS = 1000

let state: TickingState = {running: false, tick: 0}
let interval: ReturnType<typeof setInterval> | undefined
const listeners = new Set<Listener>()

function setState(next: TickingState) {
  state = next
  for (const listener of listeners) listener()
}

export const tickingStore = {
  getSnapshot: (): TickingState => state,
  subscribe: (listener: Listener) => {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
  toggle: () => {
    if (interval) {
      clearInterval(interval)
      interval = undefined
      setState({...state, running: false})
      return
    }
    interval = setInterval(() => setState({...state, tick: state.tick + 1}), TICK_INTERVAL_MS)
    setState({...state, running: true})
  },
}
