import {
  isArraySchemaType,
  isReferenceSchemaType,
  type ObjectSchemaType,
  type SchemaType,
} from '@sanity/types'
import {hasValidationContext, normalizeValidationRules} from '@sanity/validation/_internal'
import startCase from 'lodash-es/startCase.js'

import {builtinSchema} from '../../schema/createSchema'
import {getDescriptionText} from '../../util/getDescriptionText'
import {isRecord} from '../../util/isRecord'
import {hasRequiredRule} from '../input/hasRequiredRule'
import {type AgentToolFactory, type WebMcpStudioState} from '../types'
import {readOffset, readText} from './readInput'
import {clipText, fitList, getJsonLength, MAX_RESULT_LENGTH, paginate} from './resultBudget'
import {getDocumentType, getDocumentTypes, getFields, getTypeAtPath} from './schemaPath'

const MAX_DESCRIPTION_LENGTH = 160
const MAX_LIST_LENGTH = 200
/** For the keys around a page, and `nextOffset`. */
const PAGING_LENGTH = 60

type Flag = true | 'conditional' | undefined

/** Left out when it says nothing the name does not. */
const getTitle = ({name, title}: {name: string; title?: string}): string | undefined =>
  title && title !== name && title.toLowerCase() !== startCase(name).toLowerCase()
    ? title
    : undefined

const toFlag = (value: unknown): Flag => {
  if (typeof value === 'function' || Array.isArray(value)) return 'conditional'
  return value === true ? true : undefined
}

const getRequired = (type: SchemaType): Flag => {
  if (hasValidationContext(type.validation)) return 'conditional'
  return hasRequiredRule(normalizeValidationRules(type)) || undefined
}

const readOption = (option: unknown): unknown => {
  if (!isRecord(option) || !('value' in option)) return option
  const {value, title} = option
  const hasTitle =
    typeof title === 'string' && title.toLowerCase() !== startCase(String(value)).toLowerCase()
  return hasTitle ? {value, title} : value
}

const getOptions = (type: SchemaType): unknown[] => {
  const options: unknown = type.options
  return isRecord(options) && Array.isArray(options.list) ? options.list.map(readOption) : []
}

const describeList = (key: string, items: readonly unknown[], maxLength: number) =>
  items.length > 0 ? fitList(key, items, maxLength) : {}

/** `name` is what the type is called where it is used: a field, or the type itself. */
const describeType = (name: string, type: SchemaType, maxListLength: number) => {
  const isCustom = !builtinSchema.get(type.name)
  const isReference = isReferenceSchemaType(type)
  return {
    type: type.name,
    ...(isCustom && type.jsonType !== 'object' ? {jsonType: type.jsonType} : {}),
    title: getTitle({name, title: type.title}),
    description:
      clipText(getDescriptionText(type.description), MAX_DESCRIPTION_LENGTH) || undefined,
    required: getRequired(type),
    readOnly: toFlag(type.readOnly),
    hidden: toFlag(type.hidden),
    ...describeList('options', getOptions(type), maxListLength),
    ...describeList(
      'of',
      isArraySchemaType(type) ? type.of.map(({name}) => name) : [],
      maxListLength,
    ),
    ...describeList('to', isReference ? type.to.map(({name}) => name) : [], maxListLength),
  }
}

const describeField = ({name, type}: ObjectSchemaType['fields'][number]) => ({
  name,
  ...describeType(name, type, MAX_LIST_LENGTH),
  ...describeList(
    'fields',
    getFields(type).map((field) => field.name),
    MAX_LIST_LENGTH,
  ),
})

const describeDocumentTypes = (state: WebMcpStudioState, offset: number) => {
  const types = getDocumentTypes(state).map((type) => ({
    name: type.name,
    title: getTitle(type),
  }))
  const maxLength = MAX_RESULT_LENGTH - PAGING_LENGTH
  const {items, nextOffset} = paginate(types, {offset, maxLength})
  return {total: types.length, types: items, nextOffset}
}

const describeFields = (
  root: ObjectSchemaType,
  {path, offset}: {path: string | undefined; offset: number},
) => {
  const type = path ? getTypeAtPath(root, path) : root
  const fields = getFields(type).map(describeField)
  const isLeaf = fields.length === 0
  const description = {
    ...(path ? {documentType: root.name, path} : {}),
    ...describeType(
      path?.split('.').at(-1) ?? root.name,
      type,
      isLeaf ? MAX_RESULT_LENGTH / 2 : MAX_LIST_LENGTH,
    ),
    // The type's own setting, which `document.actions` may still override
    ...(!path && root.liveEdit ? {liveEdit: true} : {}),
  }
  if (isLeaf) return description

  const maxLength = MAX_RESULT_LENGTH - PAGING_LENGTH - getJsonLength(description)
  const {items, nextOffset} = paginate(fields, {offset, maxLength})
  return {...description, fieldsTotal: fields.length, fields: items, nextOffset}
}

/**
 * `studio_describe_schema`: the document types, or the fields of one.
 *
 * @internal
 */
export const createDescribeSchemaTool: AgentToolFactory = ({getStudioState}) => ({
  name: 'studio_describe_schema',
  title: 'Describe the schema',
  description:
    'Lists the document types, or with `type` the fields of one: type, options, and whether they are required, read-only or hidden. `conditional` means that it depends on the document. Use it before you write, and to find type names. Follow `nextOffset` for the rest.',
  inputSchema: {
    type: 'object',
    properties: {
      type: {type: 'string', description: 'A document type. Leave out to list them'},
      path: {
        type: 'string',
        description:
          'A field inside `type`, to describe what it holds: `seo`, or `content.hero` for the item type `hero` of an array',
      },
      offset: {type: 'integer', description: '`nextOffset` of the previous call'},
    },
  },
  effect: 'none',
  execute: (input) => {
    const state = getStudioState()
    const offset = readOffset(input)
    const typeName = readText(input, 'type')
    if (!typeName) return describeDocumentTypes(state, offset)
    return describeFields(getDocumentType(state, typeName), {path: readText(input, 'path'), offset})
  },
})
