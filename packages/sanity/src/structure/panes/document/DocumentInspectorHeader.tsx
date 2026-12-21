import {type ComponentProps} from 'react'

import {DocumentInspectorHeader as DocumentEditorInspectorHeader} from '../../../document-editor/inspectors/DocumentInspectorHeader'

/**
 * Declared here rather than re-exported: the internals `…/structure` entry keeps exporting it, and
 * that entry may only export names declared under `src/structure`.
 *
 * @hidden
 * @internal
 */
export function DocumentInspectorHeader(
  props: ComponentProps<typeof DocumentEditorInspectorHeader>,
) {
  return <DocumentEditorInspectorHeader {...props} />
}
