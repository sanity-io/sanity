import {type ObjectSchemaType, type SchemaType} from '@sanity/types'
import pick from 'lodash-es/pick.js'

import {warnIfPreviewHasFields, warnIfPreviewOnOptions} from './deprecationUtils'
import guessPreviewConfig from './guessPreviewConfig'

function parseSelection(selection: any) {
  return selection.reduce((acc: any, field: any) => {
    acc[field] = field
    return acc
  }, {})
}

function parsePreview(preview: any) {
  if (!preview) {
    return preview
  }
  const select = preview.select || preview.fields || {}
  if (Array.isArray(select)) {
    return {
      ...pick(preview, ['prepare', 'component']),
      select: parseSelection(select),
    }
  }
  return {
    ...pick(preview, ['prepare', 'component']),
    select,
  }
}

const guessedPreviews = new WeakSet<object>()

/**
 * True when the preview was inferred from the type's fields rather than declared by the type
 * definition.
 */
function isGuessedPreview(preview: unknown): boolean {
  return typeof preview === 'object' && preview !== null && guessedPreviews.has(preview)
}

const declaredPreviews = new WeakMap<object, {select: Record<string, unknown>}>()

/**
 * Remembers the preview a definition declares. The compiled type is not enough: a type that extends
 * another named type, such as the field `{name: 'internalLink', type: 'link', preview: {…}}`, always
 * gets the preview of the named type, both in the Studio and in the schema descriptors.
 */
export function rememberDeclaredPreview(type: object, typeDef: any): void {
  const preview = parsePreview(typeDef.preview || typeDef.options?.preview)
  // Without a `select` there is nothing to use instead of the named type's preview
  if (preview && Object.keys(preview.select).length > 0) {
    declaredPreviews.set(type, preview)
  }
}

/**
 * The preview declared closest to the type: by its own definition, or else by the types it extends.
 * Undefined when the only preview is one the compiler inferred.
 */
export function getDeclaredPreview(
  type: ObjectSchemaType,
): {select?: Record<string, unknown>} | undefined {
  let current: SchemaType | undefined = type
  while (current) {
    const declared = declaredPreviews.get(current)
    if (declared) {
      return declared
    }
    current = current.type
  }
  return isGuessedPreview(type.preview) ? undefined : type.preview
}

export default function createPreviewGetter(objectTypeDef: any) {
  return function previewGetter() {
    warnIfPreviewOnOptions(objectTypeDef)
    warnIfPreviewHasFields(objectTypeDef)
    const preview = parsePreview(objectTypeDef.preview || (objectTypeDef.options || {}).preview)
    if (preview) {
      return preview
    }
    const guessed = guessPreviewConfig(objectTypeDef)
    guessedPreviews.add(guessed)
    return guessed
  }
}
