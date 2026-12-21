import {CheckmarkIcon} from '@sanity/icons/Checkmark'
import {CopyIcon} from '@sanity/icons/Copy'
import {useToast} from '@sanity/ui/toast'
import {get} from '@sanity/util/paths'
import {type MouseEvent, use, useEffect, useState} from 'react'
import {InspectInspectorValueContext} from 'sanity/_singletons'
import {useTranslation} from 'sanity/i18n'

import {useSchema} from '../../../core/hooks/useSchema'
import {documentEditorLocaleNamespace} from '../../../core/i18n/localeNamespaces'
import {useCopyToClipboard} from '../../../core/studio/hooks/useCopyToClipboard'
import {isRecord} from '../../../core/util/isRecord'
import {Tooltip} from '../../../ui-components/tooltip/Tooltip'
import {FieldPathMarker} from './FieldLinks'
import {getFormPath} from './getFormPath'
import {copyValueActions, copyValueButton} from './InspectLineLabel.css'

/** How long the button shows a checkmark after a copy */
const COPIED_FEEDBACK_MS = 2000

interface InspectLineLabelProps {
  value: string
  originalValue: unknown
  isKey: boolean
  keypath: string
}

/**
 * The JSON tree renders this after a line's key, and after its value when the value is a
 * primitive. A primitive's value gets the Copy button, and so does an object's or array's key, as
 * nothing is rendered after its summary. On the root line it copies the whole document. The key of
 * a form field also gets the field's path, for `FieldLinks`.
 */
export function InspectLineLabel(props: InspectLineLabelProps) {
  const {originalValue, isKey, keypath} = props
  const data = use(InspectInspectorValueContext)
  const schema = useSchema()
  if (!isKey) {
    return keypath ? <CopyValueButton isDocument={false} value={originalValue} /> : null
  }

  // The root line's keypath is empty, which is not a path `get` can parse
  const value = keypath ? get(data, keypath) : data
  const composite = typeof value === 'object' && value !== null
  const documentType =
    isRecord(data) && typeof data._type === 'string' ? schema.get(data._type) : undefined
  const fieldPath = getFormPath(documentType, data, keypath)

  return (
    <>
      {fieldPath && <FieldPathMarker path={fieldPath} />}
      {composite && <CopyValueButton isDocument={keypath === ''} value={value} />}
    </>
  )
}

function CopyValueButton(props: {isDocument: boolean; value: unknown}) {
  const {isDocument, value} = props
  const {t} = useTranslation(documentEditorLocaleNamespace)
  const toast = useToast()
  const [, copy] = useCopyToClipboard()
  // When the last copy succeeded, so a second copy while the checkmark shows keeps it longer
  const [copiedAt, setCopiedAt] = useState<number | null>(null)
  // A large document has thousands of these buttons, and an enabled tooltip stays mounted while
  // closed, so it is enabled the first time its button is hovered or focused
  const [tooltipEnabled, setTooltipEnabled] = useState(false)

  useEffect(() => {
    if (copiedAt === null) return undefined
    const timer = setTimeout(() => setCopiedAt(null), COPIED_FEEDBACK_MS)
    return () => clearTimeout(timer)
  }, [copiedAt])

  const copied = copiedAt !== null
  let label = t('document-inspector.copy-value-button.label')
  if (copied) label = t('document-inspector.copy-value-button.copied')
  else if (isDocument) label = t('document-inspector.copy-document-button.label')
  const enableTooltip = () => setTooltipEnabled(true)

  const handleClick = async (event: MouseEvent<HTMLButtonElement>) => {
    // The button is in the line's label, which expands or collapses the line when clicked
    event.preventDefault()
    event.stopPropagation()
    // Text is copied as it is (an ID, a slug), and everything else as indented JSON
    const text = typeof value === 'string' ? value : JSON.stringify(value, null, 2)
    if (await copy(text)) {
      setCopiedAt(Date.now())
    } else {
      toast.push({status: 'error', title: t('document-inspector.copy-value-toast.title-failed')})
    }
  }

  return (
    <span className={copyValueActions}>
      <Tooltip content={label} disabled={!tooltipEnabled} placement="top">
        <button
          aria-label={label}
          className={copyValueButton}
          data-copied={copied ? '' : undefined}
          data-testid="inspect-copy-value"
          onClick={(event) => void handleClick(event)}
          onFocus={enableTooltip}
          onMouseEnter={enableTooltip}
          type="button"
        >
          {copied ? <CheckmarkIcon /> : <CopyIcon />}
        </button>
      </Tooltip>
    </span>
  )
}
