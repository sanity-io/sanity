import {type CreateWebMcpTool} from '../types'
import {createGetDocumentTool} from './getDocument'
import {createSetStringFieldTool} from './setStringField'

export const toolFactories: CreateWebMcpTool[] = [createGetDocumentTool, createSetStringFieldTool]
