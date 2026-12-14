import {AvatarCounter, AvatarStack, sx} from '../../../../kit'
import {UserAvatar} from '../../../components/userAvatar/UserAvatar'
import {useListFormat} from '../../../hooks/useListFormat'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {studioLocaleNamespace} from '../../../i18n/localeNamespaces'
import {type VersionPresence as VersionPresenceList} from '../../utils/groupPresenceByVersion'
import {entryStyles} from './VariantSetEntry.styles'

/**
 * How many entries the stack shows: up to two avatars, or the count of the rest and the most
 * recently active person. The same limit as the document list row's presence.
 */
const MAX_STACK_LENGTH = 2

/**
 * The cell of a version row's presence column: an avatar for each person who has that version
 * open. The cell is always rendered, empty when nobody has the version open, so the column holds
 * its place on every row.
 *
 * The avatars carry no native tooltip. The stack's accessible name lists the people instead.
 *
 * @internal
 */
export function VersionPresence({presence}: {presence: VersionPresenceList}) {
  const {t} = useTranslation(studioLocaleNamespace)
  const listFormat = useListFormat()

  if (presence.length === 0) {
    return <span {...sx(entryStyles.versionPresence, 'version-presence')} />
  }

  const names = listFormat.format(presence.map(({user}) => user.displayName ?? user.id))

  // As v4's stack does: the count of the rest first, then the most recently active people, who
  // come last in the list. The kit's stack counts the same people but keeps the first ones.
  const rest = presence.length - (MAX_STACK_LENGTH - 1)
  const shown = rest > 1 ? presence.slice(rest) : presence

  return (
    <span data-testid="version-presence" {...sx(entryStyles.versionPresence, 'version-presence')}>
      <AvatarStack
        maxLength={MAX_STACK_LENGTH}
        size={0}
        role="img"
        aria-label={t('document-group.version.presence', {count: presence.length, names})}
      >
        {rest > 1 && <AvatarCounter key="rest" count={rest} />}
        {shown.map(({user}) => (
          <UserAvatar key={user.id} user={user} hideTitle />
        ))}
      </AvatarStack>
    </span>
  )
}
