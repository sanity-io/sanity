import {primitives} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {useMemo} from 'react'

import {
  type AvatarSize,
  AvatarStack,
  Box,
  Flex,
  Icon,
  Skeleton,
  Text,
  VStack,
} from '../../../../kit'
import {avatarHue} from '../../../../kit/primitives/tones.styles'
import {Tooltip} from '../../../../ui-components/tooltip/Tooltip'
import {UserAvatar} from '../../../components/userAvatar/UserAvatar'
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

interface UserAvatarStackProps {
  maxLength?: number
  userIds: string[]
  size?: AvatarSize
  withTooltip?: boolean
}

function UserAvatarStack({maxLength, userIds, size, withTooltip = true}: UserAvatarStackProps) {
  return (
    <AvatarStack maxLength={maxLength} size={size}>
      {userIds.map((userId) => (
        <UserAvatar key={userId} user={userId} withTooltip={withTooltip} />
      ))}
    </AvatarStack>
  )
}

const styles = stylex.create({
  iconBox: {
    boxShadow: '0 0 0 1px var(--card-bg-color)',
    position: 'absolute',
    width: primitives['--sanity-size-avatar-0'],
    height: primitives['--sanity-size-avatar-0'],
    right: -3,
    bottom: -3,
    borderRadius: '50%',
  },
  inheritColor: {
    color: 'inherit',
  },
  avatarSkeleton: {
    borderRadius: '50%',
    width: primitives['--sanity-size-avatar-1'],
    height: primitives['--sanity-size-avatar-1'],
  },
  nameSkeleton: {
    width: '6ch',
    height: primitives['--sanity-font-text-0-line-height'],
  },
  avatarWrapper: {
    position: 'relative',
  },
})

const RELATIVE_TIME_OPTIONS: RelativeTimeOptions = {
  minimal: true,
  useTemporalPhrase: true,
}

const UserLine = ({userId}: {userId: string}) => {
  const [user, loading] = useUser(userId)

  return (
    <Flex key={userId} alignItems="center" gap={2} padding={1}>
      <Box>
        {loading || !user ? (
          <Skeleton animated xstyle={styles.avatarSkeleton} />
        ) : (
          <UserAvatar user={user} />
        )}
      </Box>
      <Box>
        {loading || !user?.displayName ? (
          <Text size={1} as="div" trim={true}>
            <Skeleton animated xstyle={styles.nameSkeleton} />
          </Text>
        ) : (
          <Text muted size={1} as="div" trim={true}>
            {user.displayName}
          </Text>
        )}
      </Box>
    </Flex>
  )
}
const ChangesBy = ({collaborators}: {collaborators: string[]}) => {
  const {t} = useTranslation('studio')
  return (
    <Flex paddingBottom={1} flexDirection="column" flexShrink={0}>
      <Box padding={1} paddingBottom={2}>
        <Text size={1} weight="medium" as="div" trim={true}>
          {t('timeline.changes.title')}
        </Text>
      </Box>
      {collaborators.map((userId) => (
        <UserLine key={userId} userId={userId} />
      ))}
    </Flex>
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
      <Flex alignItems="center" gap={3}>
        <div {...stylex.props(styles.avatarWrapper)}>
          <UserAvatarStack maxLength={3} userIds={userIds.filter(Boolean)} size={2} />
          <Flex
            alignItems="center"
            justifyContent="center"
            xstyle={[avatarHue[TIMELINE_ITEM_EVENT_TONE[type]], styles.iconBox]}
          >
            {IconComponent && <Icon icon={IconComponent} size={0} xstyle={styles.inheritColor} />}
          </Flex>
        </div>
        <VStack gap={2}>
          <Text size={1} weight="medium" as="div" trim={true}>
            {t(TIMELINE_ITEM_I18N_KEY_MAPPING[documentVariantType][type])}
            {isPublishDocumentVersionEvent(event) && documentVariantType === 'published' && (
              <>
                {' '}
                <PublishEventReleaseBadge releaseId={event.releaseId} />
              </>
            )}
          </Text>

          <Text
            as="time"
            size={1}
            muted
            dateTime={timestamp}
            title={formattedTimestamp}
            trim={true}
          >
            {updatedTimeAgo}
          </Text>
        </VStack>

        {contributors.length > 0 && showChangesBy == 'tooltip' && (
          <Flex flexBasis="0%" flexGrow={1} justifyContent="flex-end" alignItems="center">
            <Tooltip placement="top" content={<ChangesBy collaborators={contributors} />} portal>
              <Box paddingLeft={2} paddingY={2}>
                <UserAvatarStack
                  maxLength={3}
                  userIds={contributors}
                  size={0}
                  withTooltip={false}
                />
              </Box>
            </Tooltip>
          </Flex>
        )}
      </Flex>
      {contributors.length > 0 && showChangesBy === 'inline' && (
        <Box paddingTop={2}>
          <ChangesBy collaborators={contributors} />
        </Box>
      )}
    </>
  )
}
