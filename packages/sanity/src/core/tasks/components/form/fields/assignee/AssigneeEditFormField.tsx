import {Badge} from '@astryxdesign/core/Badge'
import {HStack} from '@astryxdesign/core/HStack'
import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {type Path} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {useCallback, useMemo} from 'react'

import {Tooltip} from '../../../../../../ui-components/tooltip/Tooltip'
import {TextWithTone} from '../../../../../components/textWithTone/TextWithTone'
import {useFormValue} from '../../../../../form/contexts/FormValue'
import {set} from '../../../../../form/patch/patch'
import {type PatchEvent} from '../../../../../form/patch/PatchEvent'
import {type FormPatch} from '../../../../../form/patch/types'
import {useTranslation} from '../../../../../i18n/hooks/useTranslation'
import {useMentionUser} from '../../../../context/mentionUser/useMentionUser'
import {tasksLocaleNamespace} from '../../../../i18n'
import {TasksTextSkeleton} from '../../../TasksTextSkeleton'
import {TasksUserAvatar} from '../../../TasksUserAvatar'
import {AssigneeSelectionMenu} from './AssigneeSelectionMenu'

const styles = stylex.create({
  button: {
    appearance: 'none',
    backgroundColor: {
      'default': semantic['--sanity-color-ghost-default-enabled-bg'],
      ':hover': semantic['--sanity-color-ghost-default-hovered-bg'],
    },
    borderRadius: primitives['--sanity-radius-2'],
    borderWidth: 0,
    boxShadow: {
      'default': `inset 0 0 0 1px ${semantic['--sanity-color-ghost-default-enabled-border']}`,
      ':hover': `inset 0 0 0 1px ${semantic['--sanity-color-ghost-default-hovered-border']}`,
      ':focus-visible': `inset 0 0 0 1px ${semantic['--sanity-color-focus-ring']}`,
    },
    boxSizing: 'border-box',
    color: semantic['--sanity-color-ghost-default-enabled-fg'],
    cursor: 'default',
    font: 'inherit',
    margin: 0,
    outline: 'none',
    padding: '3px 6px',
    textAlign: 'start',
  },
  grow: {
    flexBasis: '0%',
    flexGrow: 1,
    minWidth: 0,
  },
})

interface AssigneeEditFormFieldProps {
  value: string | undefined
  path: Path
  onChange: (patch: FormPatch | PatchEvent | FormPatch[]) => void
}

export function AssigneeEditFormField(props: AssigneeEditFormFieldProps) {
  const {value, onChange, path} = props
  const subscribers = useFormValue(['subscribers']) as string[] | undefined
  const {mentionOptions} = useMentionUser()
  const mentionedUser = useMemo(
    () => mentionOptions.data?.find((u) => u.id === value),
    [mentionOptions.data, value],
  )
  const {t} = useTranslation(tasksLocaleNamespace)

  const onSelect = useCallback(
    (userId: string) => {
      onChange(set(userId, path))
      if (subscribers && !subscribers.includes(userId) && userId) {
        onChange(set([...subscribers, userId], ['subscribers']))
      }
    },
    [onChange, path, subscribers],
  )

  const displayText = useMemo(() => {
    if (value) {
      if (mentionOptions.loading) return <TasksTextSkeleton width="10ch" />
      if (mentionedUser) return mentionedUser.displayName || mentionedUser.email
      if (!mentionedUser) return t('form.input.assignee.user-not-found.text')
    }
    return t('form.input.assignee.no-user-assigned.text')
  }, [mentionOptions.loading, mentionedUser, value, t])

  return (
    <AssigneeSelectionMenu
      onSelect={onSelect}
      value={value}
      menuButton={
        <button {...stylex.props(styles.button)} type="button">
          <Tooltip
            content={
              value
                ? t('form.input.assignee.user-assigned.tooltip')
                : t('form.input.assignee.no-user-assigned.tooltip')
            }
          >
            <HStack align="center" gap={3}>
              <HStack align="center" gap={2} xstyle={styles.grow}>
                <TasksUserAvatar user={mentionedUser} size={0} />
                <div>
                  <TextWithTone tone="neutral" size={1} truncate>
                    {displayText}
                  </TextWithTone>
                </div>
              </HStack>

              {value && mentionedUser && !mentionedUser.granted && (
                <Badge label={t('form.input.assignee.unauthorized.text')} />
              )}
            </HStack>
          </Tooltip>
        </button>
      }
    />
  )
}
