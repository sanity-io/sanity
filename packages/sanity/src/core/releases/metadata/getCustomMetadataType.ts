import {
  isObjectSchemaType,
  type ObjectField,
  type ObjectSchemaType,
  type Schema,
} from '@sanity/types'

import {
  RELEASE_METADATA_TYPE_NAME,
  RESERVED_RELEASE_METADATA_NAMES,
} from '../schema/releaseMetadata'

export interface CustomMetadataType {
  schemaType: ObjectSchemaType
  customFields: ObjectField[]
}

/**
 * The compiled `sanity.releaseMetadata` type and the fields `releases.metadata` adds to it, of any
 * type. Returns `null` when no custom field is configured.
 */
export function getCustomMetadataType(schema: Schema): CustomMetadataType | null {
  const schemaType = schema.get(RELEASE_METADATA_TYPE_NAME)
  if (!isObjectSchemaType(schemaType)) return null
  const customFields = schemaType.fields.filter(
    (field) => !RESERVED_RELEASE_METADATA_NAMES.has(field.name),
  )
  return customFields.length > 0 ? {schemaType, customFields} : null
}
