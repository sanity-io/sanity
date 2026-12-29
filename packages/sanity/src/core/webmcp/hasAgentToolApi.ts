/**
 * Whether the browser has WebMCP. Kept apart from the adapters, so browsers without it never load
 * them.
 *
 * @internal
 */
export const hasAgentToolApi = (): boolean =>
  typeof document !== 'undefined' && ('modelContext' in document || 'toolManager' in window)
