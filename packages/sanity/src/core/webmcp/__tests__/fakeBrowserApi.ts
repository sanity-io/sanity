import {vi} from 'vitest'

interface RegisteredTool {
  name: string
  execute: (input: unknown, options?: {signal?: AbortSignal}) => Promise<unknown>
}

/** The rules Chrome's `document.modelContext` and `window.toolManager` share. */
export const createFakeBrowserApi = <TTool extends RegisteredTool = RegisteredTool>() => {
  const tools = new Map<string, TTool>()

  const registerTool = vi.fn(async (tool: TTool, options: {signal?: AbortSignal} = {}) => {
    options.signal?.throwIfAborted()
    if (tools.has(tool.name)) {
      throw new DOMException('Duplicate tool name', 'InvalidStateError')
    }
    tools.set(tool.name, tool)
    options.signal?.addEventListener('abort', () => tools.delete(tool.name))
  })

  return {
    registerTool,
    getTool: (name: string): TTool => {
      const tool = tools.get(name)
      if (!tool) throw new Error(`The browser does not offer "${name}"`)
      return tool
    },
    listNames: () => [...tools.keys()].toSorted(),
  }
}

export const stubModelContext = (value: unknown): void => {
  Object.defineProperty(document, 'modelContext', {configurable: true, value})
}

export const stubToolManager = (value: unknown): void => {
  Object.defineProperty(window, 'toolManager', {configurable: true, value})
}

export const removeBrowserApis = (): void => {
  Reflect.deleteProperty(document, 'modelContext')
  Reflect.deleteProperty(window, 'toolManager')
}
