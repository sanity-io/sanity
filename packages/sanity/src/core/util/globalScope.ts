interface GlobalErrorChannelEvent {
  type: 'error' | 'rejection'
  error?: unknown
  lineno?: number
  colno?: number
  filename?: string
}

interface GlobalErrorChannel {
  subscribe: (callback: (event: GlobalErrorChannelEvent) => void) => () => void
}
/** @internal */
export const globalScope: typeof globalThis & {__sanityErrorChannel?: GlobalErrorChannel} =
  globalThis
