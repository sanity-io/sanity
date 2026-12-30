import {type AgentToolFactory} from '../types'
import {createCreateDocumentTool} from './createDocument'
import {createDescribeSchemaTool} from './describeSchema'
import {createEditDocumentTool} from './editDocument'
import {createFindDocumentsTool} from './findDocuments'
import {createGetContextTool} from './getContext'
import {createGetDocumentTool} from './getDocument'
import {createListActionsTool} from './listActions'
import {createOpenTool} from './open'
import {createRequestActionTool} from './requestAction'

/**
 * The tools every Studio offers.
 *
 * @internal
 */
export const agentToolFactories: readonly AgentToolFactory[] = [
  createGetContextTool,
  createOpenTool,
  createDescribeSchemaTool,
  createFindDocumentsTool,
  createGetDocumentTool,
  createCreateDocumentTool,
  createEditDocumentTool,
  createListActionsTool,
  createRequestActionTool,
]
