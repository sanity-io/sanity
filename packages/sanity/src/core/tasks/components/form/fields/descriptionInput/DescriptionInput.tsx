import {type PortableTextBlock} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {startTransition, useCallback, useEffect, useState} from 'react'

import {CommentInput} from '../../../../../comments/components/pte/comment-input/CommentInput'
import {set} from '../../../../../form/patch/patch'
import {type ArrayFieldProps} from '../../../../../form/types/fieldProps'
import {useTranslation} from '../../../../../i18n/hooks/useTranslation'
import {useCurrentUser} from '../../../../../store/user/hooks'
import {useMentionUser} from '../../../../context/mentionUser/useMentionUser'
import {tasksLocaleNamespace} from '../../../../i18n'
import {type FormMode} from '../../../../types'
import {renderBlock} from './render/renderBlock'

// The comment input renders the editable area and its actions, so the root restyles them with a
// stylesheet scoped to it. The padding and minimum height come in as custom properties.
const DESCRIPTION_INPUT_CSS = `
[data-tasks-description] [data-ui='CommentInputEditableWrap'] {
  overflow: hidden;
  padding: var(--tasks-description-padding);
  min-height: var(--tasks-description-min-height) !important;
}
[data-tasks-description][data-mode='edit'] #comment-input-root {
  box-shadow: none;
}
[data-tasks-description] [data-ui='CommentInputActions'] {
  display: none !important;
}
`

const styles = stylex.create({
  root: (mode: FormMode, minHeight: number) => ({
    '--tasks-description-padding':
      mode === 'edit' ? 'var(--sanity-space-1) 0px' : 'var(--sanity-space-3) var(--sanity-space-2)',
    '--tasks-description-min-height': `${Math.max(
      minHeight + (mode === 'edit' ? 4 : 12),
      mode === 'edit' ? 120 : 200,
    )}px`,
  }),
})

export function DescriptionInput(props: ArrayFieldProps & {mode: FormMode}) {
  const {
    value: _propValue,
    mode,
    inputProps: {onChange},
  } = props
  const value = _propValue as PortableTextBlock[] | undefined
  const currentUser = useCurrentUser()
  const {mentionOptions} = useMentionUser()

  const handleChange = useCallback((next: PortableTextBlock[]) => onChange(set(next)), [onChange])

  const [rootRef, setRootRef] = useState<HTMLDivElement | null>(null)
  const [textBoxScrollHeight, setTextBoxScrollHeight] = useState<number>(200)
  const setTextboxHeight = useCallback((ref: HTMLDivElement) => {
    const textBox = ref.querySelector('[role="textbox"]')
    if (!textBox) return

    const height = textBox.scrollHeight
    setTextBoxScrollHeight(height)
  }, [])

  const handleSetRootRef = useCallback((ref: HTMLDivElement) => {
    if (!ref) return
    startTransition(() => {
      setRootRef(ref)
    })
  }, [])

  const {t} = useTranslation(tasksLocaleNamespace)

  useEffect(() => {
    if (!rootRef) return
    // oxlint-disable-next-line react/set-state-in-effect -- pre-existing violation, to be fixed in a follow-up
    setTextboxHeight(rootRef)
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- pre-existing violation, to be fixed in a follow-up
  }, [value, setTextboxHeight, rootRef])

  if (!currentUser) return null
  return (
    <div
      {...stylex.props(styles.root(mode, textBoxScrollHeight))}
      data-mode={mode}
      data-tasks-description=""
      ref={handleSetRootRef}
    >
      <style href="sanity-tasks-description-input" precedence="default">
        {DESCRIPTION_INPUT_CSS}
      </style>
      <CommentInput
        expandOnFocus={false}
        currentUser={currentUser}
        mentionOptions={mentionOptions}
        onChange={handleChange}
        value={value ?? []}
        withAvatar={false}
        placeholder={t('form.input.description.placeholder')}
        onDiscardConfirm={() => null}
        renderBlock={renderBlock}
      />
    </div>
  )
}
