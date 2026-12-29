import {type ModelContext} from './types'

declare global {
  interface Window {
    toolManager?: ModelContext
  }
  interface Document {
    modelContext?: ModelContext
  }
}

/**
 * The W3C draft names the entry point `window.toolManager`. Chrome 161 and older ship the same
 * `registerTool()` as `document.modelContext`. `undefined` when the browser has no WebMCP.
 */
export const getModelContext = (): ModelContext | undefined =>
  window.toolManager ?? document.modelContext
