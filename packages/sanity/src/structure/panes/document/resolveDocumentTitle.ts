import {isGuessedPreview} from '@sanity/schema/_internal'
import {type ObjectSchemaType} from '@sanity/types'

/**
 * Picks the title for a document, falling back to the structure builder pane title when the
 * preview title is empty, or when Studio made the title up from field values.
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
  return titleIsMadeUp || !previewTitle ? paneTitle : (previewTitle ?? undefined)
}
