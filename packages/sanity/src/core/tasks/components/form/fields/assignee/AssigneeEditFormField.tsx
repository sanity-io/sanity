import {type Path} from '@sanity/types'
import {
  Badge,
  // oxlint-disable-next-line no-restricted-imports
  Button,
  TextSkeleton,
} from '@sanity/ui'
import * as stylex from '@stylexjs/stylex'
import {useCallback, useMemo} from 'react'
import {Text, Flex, Box} from 'ui5'

import {specificity} from '../../../../../../kit/specificity.stylex'
import {Tooltip} from '../../../../../../ui-components/tooltip/Tooltip'
import {useFormValue} from '../../../../../form/contexts/FormValue'
import {set} from '../../../../../form/patch/patch'
import {type PatchEvent} from '../../../../../form/patch/PatchEvent'
import {type FormPatch} from '../../../../../form/patch/types'
import {useTranslation} from '../../../../../i18n/hooks/useTranslation'
import {useMentionUser} from '../../../../context/mentionUser/useMentionUser'
import {tasksLocaleNamespace} from '../../../../i18n'
import {TasksUserAvatar} from '../../../TasksUserAvatar'
import {AssigneeSelectionMenu} from './AssigneeSelectionMenu'

const styles = stylex.create({
  // Button sets `padding: 0` on its root; these win over it regardless of sheet order.
  styledButton: {
    paddingTop: {default: null, [specificity.outrank]: 3},
    paddingBottom: {default: null, [specificity.outrank]: 3},
    paddingLeft: {default: null, [specificity.outrank]: 6},
    paddingRight: {default: null, [specificity.outrank]: 6},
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
      if (mentionOptions.loading) return <TextSkeleton animated style={{width: '10ch'}} />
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
        <Button className={stylex.props(styles.styledButton).className} mode="ghost" padding={0}>
          <Tooltip
            content={
              value
                ? t('form.input.assignee.user-assigned.tooltip')
                : t('form.input.assignee.no-user-assigned.tooltip')
            }
          >
            <Flex alignItems="center" gap={3}>
              <Flex alignItems="center" gap={2} flexBasis="0%" flexGrow={1}>
                <TasksUserAvatar user={mentionedUser} size={0} />
                <Box>
                  <Text size={1} truncate={1} as="div" trim={true}>
                    {displayText}
                  </Text>
                </Box>
              </Flex>

              {value && mentionedUser && !mentionedUser.granted && (
                <Badge fontSize={1}>{t('form.input.assignee.unauthorized.text')}</Badge>
              )}
            </Flex>
          </Tooltip>
        </Button>
      }
    />
  )
}
