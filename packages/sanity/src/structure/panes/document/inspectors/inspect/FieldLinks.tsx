import {type Path} from '@sanity/types'
import * as PathUtils from '@sanity/util/paths'
import {
  type FocusEvent,
  type MouseEvent,
  type ReactNode,
  use,
  useCallback,
  useMemo,
  useState,
} from 'react'
import {ChangeIndicatorTrackerContextStore} from 'sanity/_singletons'

import {findMostSpecificTarget} from '../../../../../core/changeIndicators/helpers/findMostSpecificTarget'
import {isEqualTrackedChange} from '../../../../../core/changeIndicators/isEqualTrackedChange'
import {
  useChangeIndicatorsReportedValues,
  useChangeIndicatorsReporter,
} from '../../../../../core/changeIndicators/tracker'
import {useZIndex} from '../../../../../core/components/zOffsets/useZIndex'
import {useDocumentPane} from '../../useDocumentPane'
import {fieldLinks} from './FieldLinks.css'

/**
 * Rendered in the key of a line whose value is a form field, with the field's path. The tree's
 * markup is the library's, so this is how `FieldLinks` and its styles tell those lines apart.
 */
export function FieldPathMarker(props: {path: Path}) {
  return <span data-inspect-field-path={PathUtils.toString(props.path)} hidden />
}

function getFieldPath(key: Element | null | undefined): string | undefined {
  return key?.querySelector<HTMLElement>(':scope > [data-inspect-field-path]')?.dataset
    .inspectFieldPath
}

interface HoveredField {
  /** The line's leaf: the line and, while it is expanded, the lines of its value */
  element: HTMLElement
  path: string
}

function getHoveredField(target: EventTarget): HoveredField | null {
  const line = target instanceof Element ? target.closest('.json-inspector__line') : null
  const path = getFieldPath(line?.querySelector(':scope > .json-inspector__key'))
  return line?.parentElement && path ? {element: line.parentElement, path} : null
}

/**
 * Clicking the name of a form field in the JSON tree opens the field in the form, where a click
 * on a line otherwise expands or collapses it, as its toggle still does. While the line of a form
 * field is hovered, or holds focus, a connector joins it to the field, as in review changes.
 */
export function FieldLinks(props: {children: ReactNode}) {
  const {children} = props
  const {onFocus, onPathOpen} = useDocumentPane()
  // Connectors are drawn by the document pane, which tests and stories can render without
  const canConnect = use(ChangeIndicatorTrackerContextStore) !== null
  const [hovered, setHovered] = useState<HoveredField | null>(null)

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

  const track = (event: MouseEvent<HTMLDivElement> | FocusEvent<HTMLDivElement>) => {
    const next = getHoveredField(event.target)
    setHovered((current) =>
      current && next && current.element === next.element && current.path === next.path
        ? current
        : next,
    )
  }
  const clear = () => setHovered(null)

  return (
    <div
      className={fieldLinks}
      onBlur={clear}
      onClickCapture={handleClickCapture}
      onFocus={track}
      onMouseLeave={clear}
      onMouseOver={track}
    >
      {children}
      {canConnect && hovered && (
        <HoveredFieldReporter element={hovered.element} path={hovered.path} />
      )}
    </div>
  )
}

/** Reports the hovered line the way the review changes panel reports a change */
function HoveredFieldReporter(props: HoveredField) {
  const {element, path} = props
  const id = `change-${path}`
  const fieldPath = useMemo(() => PathUtils.fromString(path), [path])
  const zIndex = useZIndex()
  const reportedValues = useChangeIndicatorsReportedValues()
  // When the form has not rendered the field, as with an item scrolled out of a virtualized array,
  // the connector falls back to a sibling item, so the line is only reported when what it would
  // join is the field itself, a field around it, or a field inside it
  const target = useMemo(
    () => findMostSpecificTarget('field', id, new Map(reportedValues)),
    [id, reportedValues],
  )
  const joinsField =
    target !== undefined &&
    (PathUtils.startsWith(target.path, fieldPath) || PathUtils.startsWith(fieldPath, target.path))

  const getSnapshot = useCallback(
    () => ({
      element,
      path: fieldPath,
      // Connectors are only drawn from a hovered change that counts as changed
      isChanged: true,
      hasFocus: false,
      hasHover: true,
      hasRevertHover: false,
      zIndex: Array.isArray(zIndex.popover) ? zIndex.popover[0] : zIndex.popover,
    }),
    [element, fieldPath, zIndex.popover],
  )
  useChangeIndicatorsReporter(joinsField ? id : null, getSnapshot, isEqualTrackedChange)
  return null
}
