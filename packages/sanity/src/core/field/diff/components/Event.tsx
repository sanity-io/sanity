import {type AvatarSize, AvatarStack, Skeleton, useTheme_v2 as useThemeV2} from '@sanity/ui'
import {type ThemeColorAvatarColorKey} from '@sanity/ui/theme'
import {clsx} from 'clsx'
import {type ComponentProps, type CSSProperties, useMemo} from 'react'
import {Box, Flex, type FlexProps, Icon, Text, VStack} from 'ui5'

import {Tooltip} from '../../../../ui-components/tooltip/Tooltip'
import {ActorBadge, ActorVia, useActorNames} from '../../../components/userAvatar/ActorBadge'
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
import {useContributorActors} from '../../../store/oauthActor/useEventActors'
import {useUser} from '../../../store/user/hooks'
import {EMPTY_ARRAY} from '../../../util/empty'
import {
  TIMELINE_ICON_COMPONENTS,
  TIMELINE_ITEM_EVENT_TONE,
  TIMELINE_ITEM_I18N_KEY_MAPPING,
} from './constants'
import {
  avatarSize0Var,
  avatarSize1Var,
  avatarSkeleton,
  iconBox,
  iconBoxColor,
  nameSkeleton,
  textLineHeight0Var,
} from './Event.css'

type ActorsByUser = Map<string, string[]>

const NO_ACTORS: ActorsByUser = new Map()

interface UserAvatarStackProps {
  actorsByUser?: ActorsByUser
  maxLength?: number
  userIds: string[]
  size?: AvatarSize
  withTooltip?: boolean
}

function UserAvatarStack({
  actorsByUser = NO_ACTORS,
  maxLength,
  userIds,
  size,
  withTooltip = true,
}: UserAvatarStackProps) {
  return (
    <AvatarStack maxLength={maxLength} size={size}>
      {userIds.map((userId) => (
        <ActorBadge key={userId} actorIds={actorsByUser.get(userId) ?? EMPTY_ARRAY}>
          <UserAvatar size={size} user={userId} withTooltip={withTooltip} />
        </ActorBadge>
      ))}
    </AvatarStack>
  )
}

function IconBox(props: FlexProps & {$color: ThemeColorAvatarColorKey}) {
  const {$color, className, style, ...rest} = props
  const {avatar} = useThemeV2()

  return (
    <Flex
      {...rest}
      className={clsx(iconBox, iconBoxColor[$color], className)}
      style={{[avatarSize0Var]: `${avatar.sizes[0].size}px`, ...style} as CSSProperties}
    />
  )
}

const RELATIVE_TIME_OPTIONS: RelativeTimeOptions = {
  minimal: true,
  useTemporalPhrase: true,
}

function AvatarSkeleton(props: ComponentProps<typeof Skeleton>) {
  const {className, style, ...rest} = props
  const {avatar} = useThemeV2()

  return (
    <Skeleton
      {...rest}
      className={clsx(avatarSkeleton, className)}
      style={{[avatarSize1Var]: `${avatar.sizes[1].size}px`, ...style} as CSSProperties}
    />
  )
}

function NameSkeleton(props: ComponentProps<typeof Skeleton>) {
  const {className, style, ...rest} = props
  const {font} = useThemeV2()

  return (
    <Skeleton
      {...rest}
      className={clsx(nameSkeleton, className)}
      style={
        {
          [textLineHeight0Var]: `${font.text.sizes[0].lineHeight}px`,
          ...style,
        } as CSSProperties
      }
    />
  )
}

const UserLine = ({userId, actorIds}: {userId: string; actorIds: string[]}) => {
  const [user, loading] = useUser(userId)

  return (
    <Flex key={userId} alignItems="center" gap={2} padding={1}>
      <Box>
        {loading || !user ? (
          <AvatarSkeleton animated />
        ) : (
          <ActorBadge actorIds={actorIds}>
            <UserAvatar user={user} />
          </ActorBadge>
        )}
      </Box>
      <Box>
        {loading || !user?.displayName ? (
          <Text size={1} as="div" trim={true}>
            <NameSkeleton animated />
          </Text>
        ) : (
          <Text muted size={1} as="div" trim={true}>
            {user.displayName}
            <ActorVia actorIds={actorIds} prefix=" " />
          </Text>
        )}
      </Box>
    </Flex>
  )
}
const ChangesBy = ({
  collaborators,
  actorsByUser,
}: {
  collaborators: string[]
  actorsByUser: ActorsByUser
}) => {
  const {t} = useTranslation('studio')
  return (
    <Flex paddingBottom={1} flexDirection="column" flexShrink={0}>
      <Box padding={1} paddingBottom={2}>
        <Text size={1} weight="medium" as="div" trim={true}>
          {t('timeline.changes.title')}
        </Text>
      </Box>
      {collaborators.map((userId) => (
        <UserLine key={userId} userId={userId} actorIds={actorsByUser.get(userId) ?? EMPTY_ARRAY} />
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

function IncludesChangesViaText({actorIds}: {actorIds: string[]}) {
  const {t} = useTranslation('studio')
  const appNames = useActorNames(actorIds)
  if (appNames === undefined) return null

  return (
    <Text size={1} muted as="div" trim={true}>
      {t('actor-attribution.includes-changes-via', {appNames})}
    </Text>
  )
}

/** For an entry with changes by more than one person, where the apps can't go next to one name */
function IncludesChangesVia({actorIds}: {actorIds: string[]}) {
  if (actorIds.length === 0) return null
  return <IncludesChangesViaText actorIds={actorIds} />
}

interface TimelineItemProps {
  event: DocumentGroupEvent
  showChangesBy: 'tooltip' | 'inline' | 'hidden'
  /**
   * Shows which apps the changes were made through, while `beta.actorAttribution` is on. Off for
   * a single field's changes, since the event's apps may not have touched that field.
   */
  showActors?: boolean
}
/**
 * @internal
 */
export function Event({event, showChangesBy = 'tooltip', showActors = true}: TimelineItemProps) {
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

  const contributorActors = useContributorActors(event)
  const actorsByUser = showActors ? contributorActors : NO_ACTORS
  const actorIds = Array.from(new Set(Array.from(actorsByUser.values()).flat()))
  const isGroupedEntry = userIds.length > 1

  return (
    <>
      <Flex alignItems="center" gap={3}>
        <div style={{position: 'relative', flexShrink: 0}}>
          <UserAvatarStack maxLength={3} userIds={userIds.filter(Boolean)} size={2} />
          <IconBox
            alignItems="center"
            justifyContent="center"
            $color={TIMELINE_ITEM_EVENT_TONE[type]}
          >
            {IconComponent && <Icon icon={IconComponent} size={0} />}
          </IconBox>
        </div>
        <VStack gap={2} style={{minWidth: 0}}>
          <Text size={1} weight="medium" as="div" trim={true}>
            {t(TIMELINE_ITEM_I18N_KEY_MAPPING[documentVariantType][type])}
            {isPublishDocumentVersionEvent(event) && documentVariantType === 'published' && (
              <>
                {' '}
                <PublishEventReleaseBadge releaseId={event.releaseId} />
              </>
            )}
          </Text>

          <Text size={1} muted as="div" trim={true}>
            <time dateTime={timestamp} title={formattedTimestamp}>
              {updatedTimeAgo}
            </time>
            <ActorVia actorIds={isGroupedEntry ? EMPTY_ARRAY : actorIds} prefix=" · " />
          </Text>
          <IncludesChangesVia actorIds={isGroupedEntry ? actorIds : EMPTY_ARRAY} />
        </VStack>

        {contributors.length > 0 && showChangesBy == 'tooltip' && (
          <Flex
            flexBasis="0%"
            flexGrow={1}
            justifyContent="flex-end"
            alignItems="center"
            style={{minWidth: 'max-content'}}
          >
            {/* Right padding leaves room for the badge, which sits 4px outside the last avatar */}
            <Tooltip
              placement="top"
              content={<ChangesBy collaborators={contributors} actorsByUser={actorsByUser} />}
              portal
            >
              <Box paddingLeft={2} paddingRight={actorsByUser.size > 0 ? 1 : 0} paddingY={2}>
                <UserAvatarStack
                  actorsByUser={actorsByUser}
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
          <ChangesBy collaborators={contributors} actorsByUser={actorsByUser} />
        </Box>
      )}
    </>
  )
}
