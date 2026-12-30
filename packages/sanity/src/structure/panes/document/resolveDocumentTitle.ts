import {isGuessedPreview} from '@sanity/schema/_internal'
import {type ObjectSchemaType} from '@sanity/types'

import {getDocumentTitleFieldPath} from './documentPanel/getDocumentTitleFieldPath'

/**
 * Picks the title for a document, falling back to the structure builder pane title only when
 * the form has no real title: an empty title field, or a title Studio made up from field values.
 */
export function resolveDocumentTitle(options: {
  previewTitle: string | null | undefined
  paneTitle: string | null | undefined
  schemaType: ObjectSchemaType | undefined
}): string | undefined {
  const {previewTitle, paneTitle, schemaType} = options
  if (!paneTitle) return previewTitle ?? undefined
  const preview = schemaType?.preview
  const titleIsMadeUp = isGuessedPreview(preview) && typeof preview?.prepare === 'function'
  const titleFieldIsEmpty = !previewTitle && getDocumentTitleFieldPath(schemaType) !== undefined
  return titleIsMadeUp || titleFieldIsEmpty ? paneTitle : (previewTitle ?? undefined)
}
