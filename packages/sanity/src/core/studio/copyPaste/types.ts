import {type ObjectSchemaType, type Path} from '@sanity/types'

import {type PatchEvent} from '../../form/patch/PatchEvent'
import {type FormDocumentValue} from '../../form/types/formDocumentValue'

/**
 * The item that copy and paste writes to the system clipboard. It holds the copied value, its path
 * and schema type, and the document it was copied from.
 *
 * @public
 */
export interface SanityClipboardItem {
  type: 'sanityClipboardItem'
  documentId?: string
  documentType?: string
  isDocument: boolean
  schemaTypeName: string
  valuePath: Path
  value: unknown
  patchType?: 'replace' | 'append'
}

/**
 * The document that pasted values are written to. Pass it to `setDocumentMeta` on
 * {@link CopyPasteContextType}, and pastes apply their patches through its `onChange` handler.
 *
 * @hidden
 * @public
 */
// TODO: lift this into its own provider
export interface DocumentMeta {
  documentId: string
  documentType: string
  schemaType: ObjectSchemaType
  onChange: (event: PatchEvent) => void
}

/**
 * The value {@link useCopyPaste} returns. `onCopy` writes the value at a path to the clipboard, and
 * `onPaste` writes the clipboard value into a path of the document set with `setDocumentMeta`.
 *
 * @hidden
 * @public
 */
export interface CopyPasteContextType {
  setDocumentMeta: (documentMeta: DocumentMeta) => void
  onCopy: (path: Path, value: FormDocumentValue | undefined, options: CopyOptions) => Promise<void>
  onPaste: (
    targetPath: Path,
    value: FormDocumentValue | undefined,
    options: PasteOptions,
  ) => Promise<void>
}

/**
 * Options shared by {@link CopyOptions} and {@link PasteOptions}. `context.source` records what
 * triggered the action, such as a field action or a keyboard shortcut.
 *
 * @hidden
 * @public
 */
export interface BaseOptions {
  context: {
    source: 'fieldAction' | 'documentFieldAction' | 'keyboardShortcut' | 'arrayItem' | 'unknown'
  }
}

/**
 * Options for `onCopy` on {@link CopyPasteContextType}. A `patchType` of `append` makes a later
 * paste into an array append the value instead of replacing the array.
 *
 * @hidden
 * @public
 */
export interface CopyOptions extends BaseOptions {
  patchType?: 'replace' | 'append'
}

/**
 * Options for `onPaste` on {@link CopyPasteContextType}.
 *
 * @hidden
 * @public
 */
export interface PasteOptions extends BaseOptions {}
