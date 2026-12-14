import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

import {UserAvatar} from '../../../components/userAvatar/UserAvatar'
import {mergeStyleXProps} from '../../../form/components/mergeStyleXProps'
import {useListFormat} from '../../../hooks/useListFormat'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {studioLocaleNamespace} from '../../../i18n/localeNamespaces'
import {type VersionPresence as VersionPresenceList} from '../../utils/groupPresenceByVersion'
import {rowStyles} from './rowStyles'

/**
 * How many entries the stack shows: up to two avatars, or the count of the rest and the most
 * recently active person. The same limit as the document list row's presence.
 */
const MAX_STACK_LENGTH = 2

const styles = stylex.create({
  stack: {
    display: 'inline-flex',
    alignItems: 'center',
  },
  // The count of the rest, as wide as an avatar. Astryx's overflow chip is wider than the
  // column, which holds two avatars.
  count: {
    boxSizing: 'border-box',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    width: 20,
    height: 20,
    borderRadius: '50%',
    backgroundColor: 'var(--card-muted-bg-color)',
    boxShadow: '0 0 0 2px var(--card-bg-color)',
    color: 'var(--card-muted-fg-color)',
    fontSize: primitives['--sanity-font-text-0-font-size'],
    fontWeight: 500,
    lineHeight: 1,
  },
  item: {
    display: 'inline-flex',
  },
  overlap: {
    marginInlineStart: -6,
  },
})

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
  const cell = mergeStyleXProps(stylex.props(rowStyles.presence), {className: 'version-presence'})

  if (presence.length === 0) {
    return <span {...cell} />
  }

  const names = listFormat.format(presence.map(({user}) => user.displayName ?? user.id))
  const overflows = presence.length > MAX_STACK_LENGTH
  const shown = overflows ? presence.slice(-(MAX_STACK_LENGTH - 1)) : presence

  return (
    <span {...cell} data-testid="version-presence">
      <span
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- can't be an img: the stack is markup, named as one image for screen readers
        role="img"
        aria-label={t('document-group.version.presence', {count: presence.length, names})}
        {...stylex.props(styles.stack)}
      >
        {overflows && (
          <span {...stylex.props(styles.count)} data-testid="version-presence-count">
            {presence.length - shown.length}
          </span>
        )}
        {shown.map(({user}, index) => (
          <span
            key={user.id}
            {...stylex.props(styles.item, (overflows || index > 0) && styles.overlap)}
          >
            <UserAvatar size={0} user={user} hideTitle />
          </span>
        ))}
      </span>
    </span>
  )
}
