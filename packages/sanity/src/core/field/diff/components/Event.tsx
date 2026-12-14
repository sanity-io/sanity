import {AvatarGroup, AvatarGroupOverflow} from '@astryxdesign/core/AvatarGroup'
import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Skeleton} from '@astryxdesign/core/Skeleton'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {useMemo} from 'react'

import {Tooltip} from '../../../../ui-components/tooltip/Tooltip'
import {AvatarSkeleton, UserAvatar} from '../../../components/userAvatar/UserAvatar'
import {mutedStyles} from '../../../form/inputs/arrays/common/typography'
import {useDateTimeFormat} from '../../../hooks/useDateTimeFormat'
import {type RelativeTimeOptions, useRelativeTime} from '../../../hooks/useRelativeTime'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {ReleaseTitle} from '../../../releases/components/ReleaseTitle'
import {VersionInlineBadge} from '../../../releases/components/VersionInlineBadge'
import {isReleaseDocument} from '../../../releases/store/types'
import {useAllReleases} from '../../../releases/store/useAllReleases'
import {getReleaseDocumentIdFromReleaseId} from '../../../releases/util/getReleaseDocumentIdFromReleaseId'
import {getReleaseTone} from '../../../releases/util/getReleaseTone'
import {
  type DocumentGroupEvent,
  isEditDocumentVersionEvent,
  isPublishDocumentVersionEvent,
} from '../../../store/events/types'
import {useUser} from '../../../store/user/hooks'
import {
  TIMELINE_ICON_COMPONENTS,
  TIMELINE_ITEM_EVENT_TONE,
  TIMELINE_ITEM_I18N_KEY_MAPPING,
} from './constants'

const AVATAR_PX = {0: 20, 2: 32} as const

interface UserAvatarStackProps {
  maxLength?: number
  userIds: string[]
  size?: keyof typeof AVATAR_PX
  withTooltip?: boolean
}

/**
 * Avatars that overlap, and a count of the ones that do not fit: with `maxLength` of 3 the last two
 * avatars show, and the others are counted.
 */
function UserAvatarStack({
  maxLength = 4,
  userIds,
  size = 2,
  withTooltip = true,
}: UserAvatarStackProps) {
  const extraCount = userIds.length - (Math.max(maxLength, 0) - 1)
  const visibleIds = extraCount > 1 ? userIds.slice(extraCount) : userIds

  return (
    <AvatarGroup data-testid="user-avatar-stack" size={AVATAR_PX[size]}>
      {visibleIds.map((userId) => (
        <UserAvatar key={userId} size={size} user={userId} withTooltip={withTooltip} />
      ))}
      {extraCount > 1 || userIds.length === 0 ? (
        <AvatarGroupOverflow count={userIds.length === 0 ? 0 : extraCount} />
      ) : null}
    </AvatarGroup>
  )
}

const styles = stylex.create({
  avatarWrapper: {
    position: 'relative',
  },
  iconBox: {
    alignItems: 'center',
    borderRadius: '50%',
    bottom: -3,
    boxShadow: '0 0 0 1px var(--card-bg-color)',
    height: primitives['--sanity-size-avatar-0'],
    justifyContent: 'center',
    position: 'absolute',
    right: -3,
    width: primitives['--sanity-size-avatar-0'],
  },
  contributors: {
    flexBasis: '0%',
    flexGrow: 1,
  },
  contributorsTrigger: {
    paddingBlock: primitives['--sanity-space-2'],
    paddingLeft: primitives['--sanity-space-2'],
  },
  changesByHeader: {
    paddingBlockEnd: primitives['--sanity-space-2'],
    paddingInline: primitives['--sanity-space-1'],
    paddingBlockStart: primitives['--sanity-space-1'],
  },
  changesBy: {
    flexShrink: 0,
    paddingBottom: primitives['--sanity-space-1'],
  },
  inlineContributors: {
    paddingTop: primitives['--sanity-space-2'],
  },
})

const AVATAR_COLORS = stylex.create({
  orange: {
    backgroundColor: `light-dark(${primitives['--sanity-palette-orange-500']}, ${primitives['--sanity-palette-orange-400']})`,
    color: `light-dark(${primitives['--sanity-palette-white']}, ${primitives['--sanity-palette-black']})`,
  },
  green: {
    backgroundColor: `light-dark(${primitives['--sanity-palette-green-500']}, ${primitives['--sanity-palette-green-400']})`,
    color: `light-dark(${primitives['--sanity-palette-white']}, ${primitives['--sanity-palette-black']})`,
  },
  blue: {
    backgroundColor: `light-dark(${primitives['--sanity-palette-blue-500']}, ${primitives['--sanity-palette-blue-400']})`,
    color: `light-dark(${primitives['--sanity-palette-white']}, ${primitives['--sanity-palette-black']})`,
  },
  yellow: {
    backgroundColor: `light-dark(${primitives['--sanity-palette-yellow-500']}, ${primitives['--sanity-palette-yellow-400']})`,
    color: `light-dark(${primitives['--sanity-palette-white']}, ${primitives['--sanity-palette-black']})`,
  },
  cyan: {
    backgroundColor: `light-dark(${primitives['--sanity-palette-cyan-500']}, ${primitives['--sanity-palette-cyan-400']})`,
    color: `light-dark(${primitives['--sanity-palette-white']}, ${primitives['--sanity-palette-black']})`,
  },
})

const RELATIVE_TIME_OPTIONS: RelativeTimeOptions = {
  minimal: true,
  useTemporalPhrase: true,
}

const UserLine = ({userId}: {userId: string}) => {
  const [user, loading] = useUser(userId)

  return (
    <HStack align="center" gap={2} padding={1}>
      <div>{loading || !user ? <AvatarSkeleton $size={1} /> : <UserAvatar user={user} />}</div>
      <div>
        {loading || !user?.displayName ? (
          <Skeleton height={primitives['--sanity-font-text-0-line-height']} width="6ch" />
        ) : (
          <Text as="div" color="inherit" hasCapsize type="supporting" xstyle={mutedStyles.text}>
            {user.displayName}
          </Text>
        )}
      </div>
    </HStack>
  )
}
const ChangesBy = ({collaborators}: {collaborators: string[]}) => {
  const {t} = useTranslation('studio')
  return (
    <VStack gap={0} xstyle={styles.changesBy}>
      <div {...stylex.props(styles.changesByHeader)}>
        <Text as="div" hasCapsize type="label">
          {t('timeline.changes.title')}
        </Text>
      </div>
      {collaborators.map((userId) => (
        <UserLine key={userId} userId={userId} />
      ))}
    </VStack>
  )
}

/**
 * Resolves and renders the release badge behind a release publish. Kept as a separate component
 * so only publish-event rows subscribe to the releases store — a releases-store emission should
 * not re-render every timeline row. When the release is missing from the store (e.g. it was
 * deleted) a stub `{_id}` keeps the badge rendered; draft publishes (no `releaseId`) show the
 * draft badge.
 */
function PublishEventReleaseBadge({releaseId}: {releaseId: string | undefined}) {
  const {t} = useTranslation('studio')
  const {map: releasesMap} = useAllReleases()
  const releaseDocumentId = releaseId ? getReleaseDocumentIdFromReleaseId(releaseId) : undefined
  const release = releaseDocumentId
    ? releasesMap.get(releaseDocumentId) || {_id: releaseDocumentId, metadata: undefined}
    : undefined

  if (!release) {
    return <VersionInlineBadge $tone="caution">{t('changes.versions.draft')}</VersionInlineBadge>
  }
  return (
    <ReleaseTitle
      title={release.metadata?.title}
      fallback={t('release.placeholder-untitled-release')}
    >
      {({displayTitle}) => (
        <VersionInlineBadge
          $tone={isReleaseDocument(release) ? getReleaseTone(release) : 'default'}
        >
          {displayTitle}
        </VersionInlineBadge>
      )}
    </ReleaseTitle>
  )
}

interface TimelineItemProps {
  event: DocumentGroupEvent
  showChangesBy: 'tooltip' | 'inline' | 'hidden'
}
/**
 * @internal
 */
export function Event({event, showChangesBy = 'tooltip'}: TimelineItemProps) {
  const {t} = useTranslation('studio')
  const {type, timestamp, documentVariantType} = event

  const IconComponent = TIMELINE_ICON_COMPONENTS[type]
  const contributors = 'contributors' in event ? event.contributors || [] : []

  const dateFormat = useDateTimeFormat({dateStyle: 'medium', timeStyle: 'short'})
  const date = new Date(timestamp)

  const updatedTimeAgo = useRelativeTime(date || '', RELATIVE_TIME_OPTIONS)

  const formattedTimestamp = useMemo(() => {
    const parsedDate = new Date(timestamp)
    const formattedDate = dateFormat.format(parsedDate)

    return formattedDate
  }, [timestamp, dateFormat])

  const userIds = isEditDocumentVersionEvent(event) ? event.contributors : [event.author]

  return (
    <>
      <HStack align="center" gap={3}>
        <div {...stylex.props(styles.avatarWrapper)}>
          <UserAvatarStack maxLength={3} userIds={userIds.filter(Boolean)} size={2} />
          <HStack
            align="center"
            justify="center"
            xstyle={[styles.iconBox, AVATAR_COLORS[TIMELINE_ITEM_EVENT_TONE[type]]]}
          >
            {IconComponent && <Icon color="inherit" icon={IconComponent} size="sm" />}
          </HStack>
        </div>
        <VStack gap={2}>
          <Text as="div" hasCapsize type="label">
            {t(TIMELINE_ITEM_I18N_KEY_MAPPING[documentVariantType][type])}
            {isPublishDocumentVersionEvent(event) && documentVariantType === 'published' && (
              <>
                {' '}
                <PublishEventReleaseBadge releaseId={event.releaseId} />
              </>
            )}
          </Text>

          <time dateTime={timestamp} title={formattedTimestamp}>
            <Text as="span" color="inherit" hasCapsize type="supporting" xstyle={mutedStyles.text}>
              {updatedTimeAgo}
            </Text>
          </time>
        </VStack>

        {contributors.length > 0 && showChangesBy == 'tooltip' && (
          <HStack align="center" justify="end" xstyle={styles.contributors}>
            <Tooltip placement="top" content={<ChangesBy collaborators={contributors} />} portal>
              <div {...stylex.props(styles.contributorsTrigger)}>
                <UserAvatarStack
                  maxLength={3}
                  userIds={contributors}
                  size={0}
                  withTooltip={false}
                />
              </div>
            </Tooltip>
          </HStack>
        )}
      </HStack>
      {contributors.length > 0 && showChangesBy === 'inline' && (
        <div {...stylex.props(styles.inlineContributors)}>
          <ChangesBy collaborators={contributors} />
        </div>
      )}
    </>
  )
}
