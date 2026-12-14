import {primitives} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import {type PortableTextBlock} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {type CSSProperties, startTransition, useCallback, useEffect, useState} from 'react'

import {sx} from '../../../../../../kit'
import {CommentInput} from '../../../../../comments/components/pte/comment-input/CommentInput'
import {set} from '../../../../../form/patch/patch'
import {type ArrayFieldProps} from '../../../../../form/types/fieldProps'
import {useTranslation} from '../../../../../i18n/hooks/useTranslation'
import {useCurrentUser} from '../../../../../store/user/hooks'
import {useMentionUser} from '../../../../context/mentionUser/useMentionUser'
import {tasksLocaleNamespace} from '../../../../i18n'
import {type FormMode} from '../../../../types'
import {renderBlock} from './render/renderBlock'

// The editable wrap, the actions row and the root of the comment input are the comment input's
// own elements, so their styles are conditions on the properties of this root.
const styles = stylex.create({
  root: {
    overflow: {'default': null, ":is(*) [data-ui='CommentInputEditableWrap']": 'hidden'},
    minHeight: {
      'default': null,
      ":is(*) [data-ui='CommentInputEditableWrap']": 'var(--description-min-height)',
    },
    display: {'default': null, ":is(*) [data-ui='CommentInputActions']": 'none'},
  },
  edit: {
    paddingTop: {
      'default': null,
      ":is(*) [data-ui='CommentInputEditableWrap']": primitives['--sanity-space-1'],
    },
    paddingBottom: {
      'default': null,
      ":is(*) [data-ui='CommentInputEditableWrap']": primitives['--sanity-space-1'],
    },
    paddingLeft: {'default': null, ":is(*) [data-ui='CommentInputEditableWrap']": 0},
    paddingRight: {'default': null, ":is(*) [data-ui='CommentInputEditableWrap']": 0},
    boxShadow: {'default': null, ':is(*) #comment-input-root': 'none'},
  },
  create: {
    paddingTop: {
      'default': null,
      ":is(*) [data-ui='CommentInputEditableWrap']": primitives['--sanity-space-3'],
    },
    paddingBottom: {
      'default': null,
      ":is(*) [data-ui='CommentInputEditableWrap']": primitives['--sanity-space-3'],
    },
    paddingLeft: {
      'default': null,
      ":is(*) [data-ui='CommentInputEditableWrap']": primitives['--sanity-space-2'],
    },
    paddingRight: {
      'default': null,
      ":is(*) [data-ui='CommentInputEditableWrap']": primitives['--sanity-space-2'],
    },
  },
})

// The theme's space steps 1 and 3, in px, for the minimum height of the editable wrap
const VERTICAL_PADDING = {edit: 4, create: 12} as const
const MIN_HEIGHT = {edit: 120, create: 200} as const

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
      ref={handleSetRootRef}
      {...sx([styles.root, mode === 'edit' ? styles.edit : styles.create], undefined, {
        '--description-min-height': `${Math.max(textBoxScrollHeight + VERTICAL_PADDING[mode], MIN_HEIGHT[mode])}px`,
      } as CSSProperties)}
    >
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
