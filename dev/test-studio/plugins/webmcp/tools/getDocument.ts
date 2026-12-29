import {readString} from '../readString'
import {resolveDocument} from '../resolveDocument'
import {type CreateWebMcpTool} from '../types'

export const createGetDocumentTool: CreateWebMcpTool = (context) => ({
  name: 'get_document',
  title: 'Get document',
  description:
    'Returns one document from the current workspace by ID. Returns the draft when there is one, otherwise the published document.',
  inputSchema: {
    type: 'object',
    properties: {documentId: {type: 'string', description: 'Published or draft document ID'}},
    required: ['documentId'],
  },
  annotations: {readOnlyHint: true, untrustedContentHint: true},
  execute: async (input) => {
    const {document} = await resolveDocument(context, readString(input, 'documentId'))
    return document
  },
})
