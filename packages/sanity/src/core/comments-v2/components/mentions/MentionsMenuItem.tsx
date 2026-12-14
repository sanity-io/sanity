import {Badge} from '@astryxdesign/core/Badge'
import {HStack} from '@astryxdesign/core/HStack'
import {Skeleton} from '@astryxdesign/core/Skeleton'
import {Text} from '@astryxdesign/core/Text'
import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {useCallback} from 'react'

import {StudioCard} from '../../../astryx'
import {type UserWithPermission} from '../../../hooks/useUserListWithPermissions'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {useUser} from '../../../store/user/hooks'
import {commentsLocaleNamespace} from '../../i18n'
import {CommentsAvatar} from '../avatars/CommentsAvatar'

const styles = stylex.create({
  card: {
    // The row the command list has made its active one looks as if the pointer were over it, for
    // the keyboard user whose pointer is elsewhere
    backgroundColor: {
      'default': null,
      ':is([data-hovered])': semantic['--sanity-color-selectable-default-hovered-bg'],
    },
    display: 'block',
    width: '100%',
  },
  inner: {
    flexBasis: '0%',
    flexGrow: 1,
    minWidth: 0,
  },
  text: {
    minWidth: 0,
  },
})

interface MentionsItemProps {
  user: UserWithPermission
  onSelect: (userId: string) => void
}

export function MentionsMenuItem(props: MentionsItemProps) {
  const {user, onSelect} = props
  const [loadedUser] = useUser(user.id)
  const {t} = useTranslation(commentsLocaleNamespace)

  const avatar = <CommentsAvatar user={loadedUser} status={user.granted ? undefined : 'inactive'} />

  const text = loadedUser ? (
    <Text
      {...{title: loadedUser.displayName}}
      as="div"
      color="inherit"
      hasCapsize
      hasTruncateTooltip={false}
      maxLines={1}
      type="supporting"
    >
      {loadedUser.displayName}
    </Text>
  ) : (
    <Skeleton height={primitives['--sanity-font-text-1-line-height']} radius={1} width="50%" />
  )

  const handleSelect = useCallback(() => {
    onSelect(user.id)
  }, [onSelect, user.id])

  return (
    <StudioCard
      as="button"
      disabled={!user.granted}
      onClick={handleSelect}
      padding={2}
      radius={2}
      xstyle={styles.card}
    >
      <HStack align="center" gap={3}>
        <HStack align="center" gap={2} xstyle={styles.inner}>
          {avatar}
          <div {...stylex.props(styles.text)}>{text}</div>
        </HStack>

        {!user.granted && <Badge label={t('mentions.unauthorized-user')} />}
      </HStack>
    </StudioCard>
  )
}
