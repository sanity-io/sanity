import {CheckmarkIcon} from '@sanity/icons/Checkmark'
import {CopyIcon} from '@sanity/icons/Copy'
import {LaunchIcon} from '@sanity/icons/Launch'
import {
  cloneElement,
  type MouseEvent,
  type ReactElement,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import {useTranslation} from 'sanity/i18n'
import {useIntentLink} from 'sanity/router'

import {useVisionTelemetry} from '../__telemetry__/useVisionTelemetry'
import {visionLocaleNamespace} from '../i18n'
import {COPIED_FEEDBACK_MS} from '../redesign/components/response/CopyResultButton'
import {VisionTooltip} from '../redesign/components/VisionTooltip'
import * as styles from './ResultView.module.css'

/**
 * The actions of one line of the result tree: copy its value and, on an `_id` or `_ref`, edit the
 * document it names. They follow the value, take the same room whether shown or not, and show
 * while the line is hovered or one of them is focused.
 */
export function ResultViewRowActions(props: {
  copyLabel: string
  onCopy: () => Promise<boolean>
  /** The document ID to open with an edit intent */
  editId?: string
}) {
  const {copyLabel, onCopy, editId} = props
  const root = useRef<HTMLSpanElement>(null)
  // The tooltips open from the pointer entering their button, which an enabled tooltip only sees
  // once it is there. The actions show while the line is hovered, so the line's hover arms them,
  // and the tooltip is ready by the time the pointer reaches a button.
  const [armed, setArmed] = useState(false)
  useEffect(() => {
    const line = root.current?.closest('label')
    if (!line || armed) return undefined
    const arm = () => setArmed(true)
    line.addEventListener('pointerenter', arm, {once: true})
    return () => line.removeEventListener('pointerenter', arm)
  }, [armed])

  return (
    <span className={styles.rowActions} data-testid="result-row-actions" ref={root}>
      <CopyValueButton armed={armed} label={copyLabel} onCopy={onCopy} />
      {editId ? <EditDocumentButton armed={armed} id={editId} /> : null}
    </span>
  )
}

function CopyValueButton({
  armed,
  label,
  onCopy,
}: {
  armed: boolean
  label: string
  onCopy: () => Promise<boolean>
}) {
  const {t} = useTranslation(visionLocaleNamespace)
  const telemetry = useVisionTelemetry()
  // When the last copy succeeded, so a second copy while the checkmark shows keeps it longer
  const [copiedAt, setCopiedAt] = useState<number | null>(null)
  useEffect(() => {
    if (copiedAt === null) return undefined
    const timer = setTimeout(() => setCopiedAt(null), COPIED_FEEDBACK_MS)
    return () => clearTimeout(timer)
  }, [copiedAt])
  const copied = copiedAt !== null

  const handleClick = async (event: MouseEvent) => {
    // The button sits in the line's label, which toggles the node when clicked
    event.preventDefault()
    event.stopPropagation()
    if (await onCopy()) {
      telemetry.copied('result')
      setCopiedAt(Date.now())
    }
  }

  return (
    <RowActionTooltip armed={armed} label={copied ? t('vision.copied') : label}>
      <button
        aria-label={label}
        className={styles.rowActionButton}
        data-copied={copied}
        data-testid="result-copy-node"
        onClick={(event) => void handleClick(event)}
        type="button"
      >
        {copied ? <CheckmarkIcon /> : <CopyIcon />}
      </button>
    </RowActionTooltip>
  )
}

function EditDocumentButton({armed, id}: {armed: boolean; id: string}) {
  const {t} = useTranslation(visionLocaleNamespace)
  const params = useMemo(() => ({id}), [id])
  const {href, onClick} = useIntentLink({intent: 'edit', params})
  const telemetry = useVisionTelemetry()
  const label = t('vision.result.edit-document')
  return (
    <RowActionTooltip armed={armed} label={label}>
      <a
        aria-label={label}
        className={styles.rowActionButton}
        data-testid="result-edit-document"
        href={href}
        onClick={(event) => {
          // Keeps the line's label from toggling the node; the intent link navigates
          event.stopPropagation()
          telemetry.documentOpened('result')
          onClick(event)
        }}
      >
        <LaunchIcon />
      </a>
    </RowActionTooltip>
  )
}

/**
 * A large result has thousands of these buttons, and every enabled tooltip mounts its content.
 * A tooltip is enabled once its line is first hovered or its button is first focused, and stays
 * enabled so the button is never remounted under the pointer or focus.
 */
function RowActionTooltip({
  armed: armedByLine,
  label,
  children,
}: {
  armed: boolean
  label: string
  children: ReactElement<{onFocus?: () => void; onMouseEnter?: () => void}>
}) {
  const [armedByButton, setArmedByButton] = useState(false)
  const arm = () => setArmedByButton(true)
  return (
    <VisionTooltip content={label} disabled={!armedByLine && !armedByButton} placement="top">
      {cloneElement(children, {onFocus: arm, onMouseEnter: arm})}
    </VisionTooltip>
  )
}
