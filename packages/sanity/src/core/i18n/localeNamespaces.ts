/**
 * The locale namespace for the studio core.
 *
 * @internal
 * @hidden
 */
export const studioLocaleNamespace = 'studio' as const

/**
 * The namespace for validation messages.
 *
 * @internal
 * @hidden
 */
export const validationLocaleNamespace = 'validation' as const

/**
 * The namespace for copy/paste messages.
 *
 * @internal
 * @hidden
 */
export const copyPasteLocalNamespace = 'copy-paste' as const

/**
 * The namespace for feedback UI strings.
 *
 * @internal
 * @hidden
 */
export const feedbackLocaleNamespace = 'feedback' as const

/**
 * The namespace for the document editor's strings. The plugins that render the editor register its
 * bundle (`bundles/document-editor`).
 *
 * @internal
 * @hidden
 */
export const documentEditorLocaleNamespace = 'document-editor' as const
