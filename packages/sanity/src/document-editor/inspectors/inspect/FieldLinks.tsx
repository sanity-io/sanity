import {type Path} from '@sanity/types'
import * as PathUtils from '@sanity/util/paths'
import {type MouseEvent, type ReactNode} from 'react'

import {useDocumentEditor} from '../../hooks/useDocumentEditor'
import {fieldLinks} from './FieldLinks.css'

/**
 * Rendered in the key of a line whose value is a form field, with the field's path. The tree's
 * markup is the library's, so this is how `FieldLinks` and its styles tell those lines apart.
 */
export function FieldPathMarker(props: {path: Path}) {
  return <span data-inspect-field-path={PathUtils.toString(props.path)} hidden />
}

function getFieldPath(key: Element | null): string | undefined {
  return key?.querySelector<HTMLElement>(':scope > [data-inspect-field-path]')?.dataset
    .inspectFieldPath
}

/**
 * Clicking the name of a form field in the JSON tree opens the field in the form, where a click
 * on a line otherwise expands or collapses it, as its toggle still does.
 */
export function FieldLinks(props: {children: ReactNode}) {
  const {children} = props
  const {onFocus, onPathOpen} = useDocumentEditor()

  const handleClickCapture = (event: MouseEvent<HTMLDivElement>) => {
    const {target} = event
    if (!(target instanceof Element) || target.closest('button')) return
    const path = getFieldPath(target.closest('.json-inspector__key'))
    if (!path) return
    // Captured before the line's own click handler, which expands or collapses the line
    event.preventDefault()
    event.stopPropagation()
    const fieldPath = PathUtils.fromString(path)
    onPathOpen(fieldPath)
    onFocus(fieldPath)
  }

  return (
    <div className={fieldLinks} onClickCapture={handleClickCapture}>
      {children}
    </div>
  )
}
