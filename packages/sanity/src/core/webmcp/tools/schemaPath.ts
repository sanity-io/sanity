import {schemaType as previewSecretTypeName} from '@sanity/preview-url-secret/constants'
import {
  type ArraySchemaType,
  isArraySchemaType,
  isObjectSchemaType,
  isReferenceSchemaType,
  type ObjectSchemaType,
  type SchemaType,
} from '@sanity/types'

import {getSearchableTypes} from '../../search/common/getSearchableTypes'
import {CapabilityError} from '../errors'
import {type WebMcpStudioState} from '../types'
import {clipText} from './resultBudget'

const MAX_NAMES_LENGTH = 400

const listNames = (types: readonly {name: string}[]): string =>
  clipText(types.map(({name}) => name).join(', '), MAX_NAMES_LENGTH) || 'none'

/**
 * The types an agent can work with. Presentation adds one that holds secrets, which grant access to
 * unpublished content.
 *
 * @internal
 */
export const getDocumentTypes = ({
  workspace,
}: Pick<WebMcpStudioState, 'workspace'>): ObjectSchemaType[] =>
  getSearchableTypes(workspace.schema).filter(({name}) => name !== previewSecretTypeName)

/** @internal */
export const getDocumentType = (
  state: Pick<WebMcpStudioState, 'workspace'>,
  name: string,
): ObjectSchemaType => {
  const types = getDocumentTypes(state)
  const type = types.find((candidate) => candidate.name === name)
  if (type) return type
  throw new CapabilityError(
    'INVALID_INPUT',
    `There is no document type "${clipText(name, 80)}". Types: ${listNames(types)}`,
  )
}

/** The fields an author can fill in, so not the ones a reference or an array brings along. */
export const getFields = (type: SchemaType): ObjectSchemaType['fields'] =>
  isObjectSchemaType(type) && !isReferenceSchemaType(type) ? type.fields : []

const getMember = (type: ArraySchemaType, name: string): SchemaType | undefined =>
  type.of.find((member) => member.name === name)

/** An array with one kind of item needs no name for it: `authors.name` is clear enough. */
const getContainer = (type: SchemaType): SchemaType =>
  isArraySchemaType(type) && type.of.length === 1 ? type.of[0] : type

/**
 * The type at a path of field names. An array is followed by the name of an item type:
 * `content.hero.title`. Item selectors such as `[0]` and `[_key=="a"]` are ignored.
 *
 * @internal
 */
export const getTypeAtPath = (root: ObjectSchemaType, path: string): SchemaType => {
  const segments = path
    .replace(/\[[^\]]*\]/g, '')
    .split('.')
    .filter(Boolean)
  return segments.reduce<SchemaType>((type, segment) => {
    const member = isArraySchemaType(type) ? getMember(type, segment) : undefined
    if (member) return member

    const container = getContainer(type)
    const fields = getFields(container)
    const field = fields.find(({name}) => name === segment)
    if (field) return field.type

    throw new CapabilityError(
      'INVALID_INPUT',
      `"${clipText(segment, 80)}" in "path" does not exist. Available there: ${listNames(isArraySchemaType(container) ? container.of : fields)}`,
    )
  }, root)
}
