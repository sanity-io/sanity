/** These functions run in the page, so they cannot use anything outside their own body. */

interface InstallOptions {
  keepModelContext: boolean
}

/**
 * Adds a `window.toolManager` that follows the W3C draft of 24 December 2026, and passes the tools
 * on to Chromium's own `document.modelContext`, so that a real MCP client can call them.
 */
export const installToolManager = ({keepModelContext}: InstallOptions): void => {
  const modelContext: unknown = Reflect.get(document, 'modelContext')
  if (typeof modelContext !== 'object' || modelContext === null) return
  const nativeRegisterTool = Reflect.get(modelContext, 'registerTool')

  const toolManagerNames: string[] = []
  const modelContextNames: string[] = []
  Reflect.set(window, '__toolManagerNames', toolManagerNames)
  Reflect.set(window, '__modelContextNames', modelContextNames)

  if (keepModelContext) {
    Object.defineProperty(modelContext, 'registerTool', {
      value: (tool: {name: string}, options: unknown) => {
        modelContextNames.push(tool.name)
        return nativeRegisterTool.call(modelContext, tool, options)
      },
    })
  } else {
    Reflect.deleteProperty(Document.prototype, 'modelContext')
  }

  const readOneOf = (record: Record<string, unknown>, key: string, values: string[]) => {
    const value = record[key]
    if (typeof value !== 'string' || !values.includes(value)) {
      throw new TypeError(`"${key}" must be one of ${values.join(', ')}`)
    }
  }

  Object.defineProperty(window, 'toolManager', {
    value: {
      registerTool: async (
        tool: {
          name: string
          naturalLanguageProperties: {
            title?: string
            description: string
            inputSchema: unknown
            outputSchema: unknown
            annotations: Record<string, unknown>
          }
          execute: unknown
        },
        options: unknown,
      ) => {
        const {title, description, inputSchema, outputSchema, annotations} =
          tool.naturalLanguageProperties
        if (!description || typeof outputSchema !== 'object') {
          throw new TypeError('A description and an output schema are required')
        }
        readOneOf(annotations, 'effectHint', ['unknown', 'none', 'modifies', 'consequential'])
        readOneOf(annotations, 'outputTrustHint', ['unknown', 'untrusted', 'trusted'])
        readOneOf(annotations, 'audienceHint', ['unknown', 'user', 'developer'])
        toolManagerNames.push(tool.name)
        await nativeRegisterTool.call(
          modelContext,
          {name: tool.name, title, description, inputSchema, execute: tool.execute},
          options,
        )
      },
    },
  })
}

export const hideModelContext = (): void => {
  Reflect.deleteProperty(Document.prototype, 'modelContext')
}

/** The names registered through `__toolManagerNames` or `__modelContextNames`, without repeats. */
export const readRegisteredNames = (key: string): string[] => {
  const names: unknown = Reflect.get(window, key)
  return Array.isArray(names) ? [...new Set(names.map(String))] : []
}

/** Calls a tool as code in the page does. The MCP server refuses input that is not an object. */
export const callToolInPage = async ({
  name,
  input,
}: {
  name: string
  input: unknown
}): Promise<unknown> => {
  const modelContext = Reflect.get(document, 'modelContext')
  const tools: {name: string}[] = await modelContext.getTools()
  const tool = tools.find((candidate) => candidate.name === name)
  return modelContext.executeTool(tool, input)
}
