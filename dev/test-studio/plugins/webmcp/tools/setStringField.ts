import {combineLatest, firstValueFrom} from 'rxjs'
import {filter, timeout} from 'rxjs/operators'
import {isObjectSchemaType} from 'sanity'

import {readString} from '../readString'
import {resolveDocument} from '../resolveDocument'
import {type CreateWebMcpTool} from '../types'

const SAVE_TIMEOUT_MS = 20_000

export const createSetStringFieldTool: CreateWebMcpTool = (context) => ({
  name: 'set_string_field',
  title: 'Set string field',
  description:
    'Sets a top-level string field on an existing document in the current workspace. Edits the draft and never publishes. Resolves once the change is saved.',
  inputSchema: {
    type: 'object',
    properties: {
      documentId: {type: 'string', description: 'Published or draft document ID'},
      field: {type: 'string', description: 'Name of a top-level string field in the schema type'},
      value: {type: 'string', description: 'The new value'},
    },
    required: ['documentId', 'field', 'value'],
  },
  annotations: {readOnlyHint: false},
  execute: async (input) => {
    const field = readString(input, 'field')
    const value = readString(input, 'value')
    const {publishedId, type, document} = await resolveDocument(
      context,
      readString(input, 'documentId'),
    )

    const schemaType = context.schema.get(type)
    const member = isObjectSchemaType(schemaType)
      ? schemaType.fields.find((candidate) => candidate.name === field)
      : undefined
    if (member?.type.jsonType !== 'string') {
      throw new Error(`"${field}" is not a string field of type "${type}"`)
    }

    const {pair} = context.documentStore
    const result = {documentId: publishedId, field, previousValue: document[field] ?? null, value}
    if (document[field] === value) {
      return result
    }

    const saved$ = combineLatest([
      pair.consistencyStatus(publishedId, type),
      pair.editState(publishedId, type),
    ]).pipe(
      filter(([isSaved, {draft, published}]) => isSaved && (draft ?? published)?.[field] === value),
      timeout(SAVE_TIMEOUT_MS),
    )
    const operations = await firstValueFrom(
      pair.editOperations(publishedId, type).pipe(
        filter(({patch}) => patch.disabled !== 'NOT_READY'),
        timeout(SAVE_TIMEOUT_MS),
      ),
    )
    const saved = firstValueFrom(saved$)
    operations.patch.execute([{set: {[field]: value}}])
    await saved
    return result
  },
})
