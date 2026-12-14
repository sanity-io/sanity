import {semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ComponentPropsWithRef, useCallback, useMemo} from 'react'

import {Badge, Card, type CardProps, Flex, Text, TextSkeleton} from '../../../../../../kit'
import {set} from '../../../../../form/patch/patch'
import {type StringInputProps} from '../../../../../form/types/inputProps'
import {useTranslation} from '../../../../../i18n/hooks/useTranslation'
import {useMentionUser} from '../../../../context/mentionUser/useMentionUser'
import {tasksLocaleNamespace} from '../../../../i18n'
import {TasksUserAvatar} from '../../../TasksUserAvatar'
import {AssigneeSelectionMenu} from './AssigneeSelectionMenu'

const styles = stylex.create({
  focusableCard: {
    borderColor: {
      'default': 'var(--card-border-color)',
      ':focus-within': 'var(--card-focus-ring-color)',
    },
  },
  // Not while selected, where the card's own muted colour reads on its inverted background
  focusableCardUnselected: {
    'borderColor': {
      'default': 'var(--card-border-color)',
      ':focus-within': 'var(--card-focus-ring-color)',
    },
    '--card-muted-fg-color': semantic['--sanity-color-input-default-enabled-placeholder'],
  },
})

/** A plain element, so the card is interactive (it tints on hover and when selected) like a v4 `data-as="button"` card. */
function FocusableElement(props: ComponentPropsWithRef<'div'>) {
  return <div {...props} />
}

/** The card the menu opens from. `MenuButton` marks it `selected` while the menu is open. */
function FocusableCard(props: Omit<CardProps<typeof FocusableElement>, 'as' | 'xstyle'>) {
  const {selected} = props
  return (
    <Card
      {...props}
      as={FocusableElement}
      xstyle={selected ? styles.focusableCard : styles.focusableCardUnselected}
    />
  )
}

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
      if (mentionOptions.loading) return <TextSkeleton animated width="10ch" />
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
        <FocusableCard border data-as="button" padding={1} radius={2} tabIndex={0}>
          <Flex alignItems="center" gap={3}>
            <Flex alignItems="center" gap={1} flexBasis="0%" flexGrow={1}>
              <TasksUserAvatar user={mentionedUser} size={1} border={false} />
              <Text size={1} truncate={1} muted={!mentionedUser} as="div" trim={true}>
                {displayText}
              </Text>
            </Flex>

            {value && mentionedUser && !mentionedUser.granted && (
              <Badge fontSize={1}>{t('form.input.assignee.unauthorized.text')}</Badge>
            )}
          </Flex>
        </FocusableCard>
      }
    />
  )
}
