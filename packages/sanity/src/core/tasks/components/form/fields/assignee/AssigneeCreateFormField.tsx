import {Badge} from '@astryxdesign/core/Badge'
import {HStack} from '@astryxdesign/core/HStack'
import {semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {useCallback, useMemo} from 'react'

import {StudioCard} from '../../../../../astryx'
import {TextWithTone} from '../../../../../components/textWithTone/TextWithTone'
import {set} from '../../../../../form/patch/patch'
import {type StringInputProps} from '../../../../../form/types/inputProps'
import {useTranslation} from '../../../../../i18n/hooks/useTranslation'
import {useMentionUser} from '../../../../context/mentionUser/useMentionUser'
import {tasksLocaleNamespace} from '../../../../i18n'
import {TasksTextSkeleton} from '../../../TasksTextSkeleton'
import {TasksUserAvatar} from '../../../TasksUserAvatar'
import {AssigneeSelectionMenu} from './AssigneeSelectionMenu'

const styles = stylex.create({
  card: {
    borderColor: {
      'default': null,
      ':focus-within': 'var(--card-focus-ring-color)',
    },
    borderStyle: 'solid',
    borderWidth: 1,
  },
  grow: {
    flexBasis: '0%',
    flexGrow: 1,
    minWidth: 0,
  },
  placeholder: {
    color: semantic['--sanity-color-input-default-enabled-placeholder'],
  },
})

export function AssigneeCreateFormField(props: StringInputProps) {
  const {value, onChange} = props
  const {mentionOptions} = useMentionUser()
  const mentionedUser = useMemo(
    () => mentionOptions.data?.find((u) => u.id === value),
    [mentionOptions.data, value],
  )

  const onSelect = useCallback((userId: string) => onChange(set(userId)), [onChange])
  const {t} = useTranslation(tasksLocaleNamespace)
  const displayText = useMemo(() => {
    if (value) {
      if (mentionOptions.loading) return <TasksTextSkeleton width="10ch" />
      if (mentionedUser) return mentionedUser.displayName || mentionedUser.email
      if (!mentionedUser) return t('form.input.assignee.user-not-found.text')
    }
    return t('form.input.assignee.search.placeholder')
  }, [mentionOptions.loading, mentionedUser, value, t])

  return (
    <AssigneeSelectionMenu
      onSelect={onSelect}
      value={value}
      menuButton={
        <StudioCard data-as="button" padding={1} radius={2} tabIndex={0} xstyle={styles.card}>
          <HStack align="center" gap={3}>
            <HStack align="center" gap={1} xstyle={styles.grow}>
              <TasksUserAvatar user={mentionedUser} size={1} border={false} />
              <div {...stylex.props(!mentionedUser && styles.placeholder, styles.grow)}>
                <TextWithTone tone="neutral" size={1} truncate>
                  {displayText}
                </TextWithTone>
              </div>
            </HStack>

            {value && mentionedUser && !mentionedUser.granted && (
              <Badge label={t('form.input.assignee.unauthorized.text')} />
            )}
          </HStack>
        </StudioCard>
      }
    />
  )
}
