import {useEffect} from 'react'
import {useDocumentStore, useSchema} from 'sanity'

import {getModelContext} from './getModelContext'
import {toolFactories} from './tools'

export const useRegisterWebMcpTools = (): void => {
  const documentStore = useDocumentStore()
  const schema = useSchema()

  useEffect(() => {
    const modelContext = getModelContext()
    if (!modelContext) {
      return undefined
    }

    const controller = new AbortController()
    for (const createTool of toolFactories) {
      const tool = createTool({documentStore, schema})
      modelContext.registerTool(tool, {signal: controller.signal}).catch((error: unknown) => {
        if (!controller.signal.aborted) {
          console.error(`Could not register the WebMCP tool "${tool.name}"`, error)
        }
      })
    }
    return () => controller.abort()
  }, [documentStore, schema])
}
