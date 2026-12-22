import {isKeyedObject, type Path, type SchemaType} from '@sanity/types'

import {getItemType, getPrimitiveItemType} from '../../../../../core/form/store/utils/getItemType'
import {isRecord} from '../../../../../core/util/isRecord'

const INDEX_SEGMENT = /^\d+$/

/**
 * The form path of the value at a JSON tree keypath, like `reviews.0.title`, when the form has a
 * field or an array item for it, and `undefined` for anything else, like `_id` or an item's
 * `_key`. Array items are addressed by their `_key` when they have one, as the form does.
 *
 * Attribute names cannot contain dots, so a keypath splits on them.
 */
export function getFormPath(
  schemaType: SchemaType | undefined,
  document: unknown,
  keypath: string,
): Path | undefined {
  if (!schemaType || keypath === '') return undefined

  const path: Path = []
  let type: SchemaType = schemaType
  let value = document

  for (const segment of keypath.split('.')) {
    if (type.jsonType === 'object' && isRecord(value)) {
      const field = type.fields.find((candidate) => candidate.name === segment)
      if (!field) return undefined

      path.push(segment)
      type = field.type
      value = value[segment]
      continue
    }

    if (type.jsonType === 'array' && Array.isArray(value) && INDEX_SEGMENT.test(segment)) {
      const index = Number(segment)
      const item: unknown = value[index]
      const itemType = isRecord(item) ? getItemType(type, item) : getPrimitiveItemType(type, item)
      if (!itemType) return undefined

      path.push(isKeyedObject(item) ? {_key: item._key} : index)
      type = itemType
      value = item
      continue
    }

    return undefined
  }

  return path
}
