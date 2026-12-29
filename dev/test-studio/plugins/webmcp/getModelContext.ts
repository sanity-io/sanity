import {type ModelContext} from './types'

declare global {
  interface Document {
    modelContext?: ModelContext
  }
}

/**
 * The API as Chrome ships it, `undefined` in browsers without WebMCP. The W3C draft has since moved
 * to `window.toolManager`, whose `registerTool()` takes a different tool shape, so that one needs an
 * adapter here rather than a fallback.
 */
export const getModelContext = (): ModelContext | undefined => document.modelContext
