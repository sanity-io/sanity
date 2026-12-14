import {HStack} from '@astryxdesign/core/HStack'
import {VStack} from '@astryxdesign/core/VStack'
import {type ReactNode, useEffect, useRef} from 'react'

import {VisionCodeMirror, type VisionCodeMirrorHandle} from '../../../codemirror/VisionCodeMirror'
import {layoutStyles} from '../../../ui/layout'
import {VisionCard} from '../../../ui/VisionCard'
import {VisionLabel} from '../../../ui/VisionLabel'
import {redesignParamsExtensions} from '../../util/editorTheme'
import * as styles from '../redesign.module.css'

/**
 * A JSON editor whose text can also be replaced from outside, by a loaded document or a template.
 * It grows into the height its flex container leaves over.
 */
export function JsonEditor(props: {
  label: string
  testId: string
  value: string
  onChange: (text: string) => void
  /** Shown at the end of the label's row */
  actions?: ReactNode
}) {
  const {label, testId, value, onChange, actions} = props
  const editorRef = useRef<VisionCodeMirrorHandle>(null)
  const shown = useRef(value)
  // A new value from outside replaces the text; an edit made here is already in the editor
  useEffect(() => {
    if (value === shown.current) return
    shown.current = value
    editorRef.current?.resetEditorContent(value)
  }, [value])
  return (
    <VStack gap={2} xstyle={[layoutStyles.minHeight0, layoutStyles.grow]}>
      <HStack align="center" gap={2} xstyle={layoutStyles.noShrink}>
        <VisionLabel muted size={0}>
          {label}
        </VisionLabel>
        <VStack xstyle={layoutStyles.grow} />
        {actions}
      </HStack>
      <VisionCard border className={styles.jsonEditorBox} data-testid={testId} radius={2}>
        <VisionCodeMirror
          extensions={redesignParamsExtensions}
          initialValue={value}
          label={label}
          onChange={(text) => {
            shown.current = text
            onChange(text)
          }}
          ref={editorRef}
          underHeader
        />
      </VisionCard>
    </VStack>
  )
}
