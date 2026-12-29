import {type DocumentStore, type Schema} from 'sanity'

export type ToolInput = Record<string, unknown>

export interface WebMcpTool {
  name: string
  title: string
  description: string
  inputSchema: Record<string, unknown>
  annotations: {readOnlyHint: boolean; untrustedContentHint?: boolean; consequentialHint?: boolean}
  execute: (input: ToolInput) => Promise<unknown>
}

/** What the Studio hands to every tool. Extend it when a tool needs more of the Studio. */
export interface StudioToolContext {
  documentStore: DocumentStore
  schema: Schema
}

export type CreateWebMcpTool = (context: StudioToolContext) => WebMcpTool

export interface ModelContext {
  registerTool: (tool: WebMcpTool, options: {signal: AbortSignal}) => Promise<void>
}
