import {primitives} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import {type User} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {type RefAttributes, Suspense, use, useMemo} from 'react'
import {type ObservablePromise, useObservablePromise} from 'react-rx'
import {catchError, type Observable, of} from 'rxjs'

import {
  Avatar,
  type AvatarPosition,
  type AvatarProps,
  type AvatarSize,
  type AvatarStatus,
} from '../../../kit/primitives/Avatar'
import {Skeleton} from '../../../kit/primitives/Skeleton'
import {Tooltip} from '../../../ui-components/tooltip/Tooltip'
import {useUserStore} from '../../store/datastores'
import {useCurrentUser} from '../../store/user/hooks'
import {getUserFromCurrentUser, type UserStore} from '../../store/user/userStore'
import {useUserColor} from '../../user-color/hooks'
import {createObservableCache} from '../../util/createObservableCache'
import {isRecord} from '../../util/isRecord'

const skeletonStyles = stylex.create({
  round: {borderRadius: '50%'},
  s0: {width: primitives['--sanity-size-avatar-0'], height: primitives['--sanity-size-avatar-0']},
  s1: {width: primitives['--sanity-size-avatar-1'], height: primitives['--sanity-size-avatar-1']},
  s2: {width: primitives['--sanity-size-avatar-2'], height: primitives['--sanity-size-avatar-2']},
  s3: {width: primitives['--sanity-size-avatar-3'], height: primitives['--sanity-size-avatar-3']},
})

const SKELETON_SIZES = [
  skeletonStyles.s0,
  skeletonStyles.s1,
  skeletonStyles.s2,
  skeletonStyles.s3,
] as const

interface AvatarSkeletonProps {
  $size?: AvatarSize
  animated?: boolean
  delay?: number
}

/**
 * A loading skeleton element representing a user avatar
 * @beta
 */
export function AvatarSkeleton(props: AvatarSkeletonProps) {
  const {$size = 1, animated, delay} = props
  return (
    <Skeleton
      animated={animated}
      delay={delay}
      xstyle={[skeletonStyles.round, SKELETON_SIZES[$size]]}
    />
  )
}

/**
 * @hidden
 * @beta
 */
export interface UserAvatarProps {
  __unstable_hideInnerStroke?: AvatarProps['__unstable_hideInnerStroke']
  animateArrowFrom?: AvatarPosition
  /**
   * Leaves out the browser's own name tooltip. For an avatar whose name another label already
   * gives, such as an avatar stack with its own tooltip and `aria-label`.
   */
  hideTitle?: boolean
  position?: AvatarPosition
  size?: AvatarSize
  status?: AvatarStatus
  tone?: 'navbar'
  user: User | string
  withTooltip?: boolean
}

const symbols = /[^\p{Alpha}\p{White_Space}]/gu
const whitespace = /\p{White_Space}+/u

const LEGACY_TO_UI_AVATAR_SIZES: {[key: string]: AvatarSize | undefined} = {
  small: 0,
  medium: 1,
  large: 2,
}

function nameToInitials(fullName: string) {
  const namesArray = fullName.replace(symbols, '').split(whitespace)

  if (namesArray.length === 1) {
    return `${namesArray[0].charAt(0)}`.toUpperCase()
  }

  return `${namesArray[0].charAt(0)}${namesArray[namesArray.length - 1].charAt(0)}`
}

/**
 * @hidden
 * @beta
 */
export function UserAvatar(props: UserAvatarProps) {
  const {user, withTooltip, ...restProps} = props
  // Untyped callers still pass legacy string sizes, which neither `Avatar` nor the skeletons take
  const size = typeof props.size === 'string' ? LEGACY_TO_UI_AVATAR_SIZES[props.size] : props.size

  if (isRecord(user)) {
    if (withTooltip) {
      return <TooltipUserAvatar {...restProps} size={size} user={user as User} />
    }

    return <StaticUserAvatar {...restProps} size={size} user={user as User} />
  }

  return <UserAvatarLoader {...props} size={size} user={user as string} />
}

function TooltipUserAvatar(props: Omit<UserAvatarProps, 'user'> & {user: User}) {
  const {
    user: {displayName},
  } = props

  // `Avatar` also renders its `title` as a native browser tooltip, so the wrapper carries the name
  return (
    <Tooltip content={displayName} placement="top" portal>
      <div role="img" aria-label={displayName} style={{display: 'inline-block'}}>
        <StaticUserAvatar {...props} hideTitle />
      </div>
    </Tooltip>
  )
}

function StaticUserAvatar(
  props: Omit<UserAvatarProps, 'user'> & {
    user: User
  } & RefAttributes<HTMLDivElement>,
) {
  const {ref, user, animateArrowFrom, hideTitle, position, size, status, tone, ...restProps} = props
  const userColor = useUserColor(user.id)

  return (
    // React can suspend on the `<img>` that `Avatar` renders until the image has loaded
    <Suspense fallback={<AvatarSkeleton $size={size} animated />}>
      <Avatar
        __unstable_hideInnerStroke
        animateArrowFrom={animateArrowFrom}
        arrowPosition={position}
        color={userColor.name}
        data-legacy-tone={tone}
        initials={user?.displayName && nameToInitials(user.displayName)}
        src={user?.imageUrl}
        ref={ref}
        size={size}
        status={status}
        title={hideTitle ? undefined : user?.displayName}
        {...restProps}
      />
    </Suspense>
  )
}

// react-rx keeps one settled promise per observable, so every avatar for a user shares one
// observable. The cache keeps a user while anything subscribes to it, and react-rx stays
// subscribed while an avatar for the user is mounted and for `USER_TTL` after the last one
// unmounts: avatars mounting in that time render without suspending.
const USER_TTL = 5 * 60_000
const userCaches = new WeakMap<UserStore, (userId: string) => Observable<User | null>>()
// The cache drops a lookup that errors, so the next avatar for that user looks it up again. The
// error becomes `null` (a placeholder) after the cache, memoized per cached observable so avatars
// for the same user keep sharing one react-rx promise
const avatarUsers = new WeakMap<Observable<User | null>, Observable<User | null>>()

function observeUser(userStore: UserStore, userId: string): Observable<User | null> {
  let cache = userCaches.get(userStore)
  if (!cache) {
    cache = createObservableCache((id) => userStore.getUser(id), {ttl: USER_TTL})
    userCaches.set(userStore, cache)
  }
  const user$ = cache(userId)
  let avatarUser$ = avatarUsers.get(user$)
  if (!avatarUser$) {
    avatarUser$ = user$.pipe(
      catchError((err) => {
        console.error(err)
        return of(null)
      }),
    )
    avatarUsers.set(user$, avatarUser$)
  }
  return avatarUser$
}

function UserAvatarLoader({user, ...loadedProps}: Omit<UserAvatarProps, 'user'> & {user: string}) {
  const currentUser = useCurrentUser()

  // The signed-in user is resolved before the studio renders, and the user store answers `me`
  // and the user's own id from that same record. Rendering it from here, rather than asking the
  // store and suspending on its answer, paints the user's own avatar (the navbar's user menu)
  // together with its surroundings instead of a skeleton first.
  if (currentUser && (user === 'me' || user === currentUser.id)) {
    return <UserAvatar {...loadedProps} user={getUserFromCurrentUser(currentUser)} />
  }

  return <RemoteUserAvatar {...loadedProps} user={user} />
}

function RemoteUserAvatar({user, ...loadedProps}: Omit<UserAvatarProps, 'user'> & {user: string}) {
  const userStore = useUserStore()
  const observable = useMemo(() => observeUser(userStore, user), [userStore, user])
  // Read with `use()` below the boundary, never here: the lookup starts when this component commits
  const promise = useObservablePromise(observable, {ttl: USER_TTL})

  return (
    <Suspense fallback={<AvatarSkeleton $size={loadedProps.size} animated />}>
      <UserAvatarLoaderResolver {...loadedProps} promise={promise} />
    </Suspense>
  )
}

function UserAvatarLoaderResolver({
  promise,
  ...loadedProps
}: Omit<UserAvatarProps, 'user'> & {promise: ObservablePromise<User | null>}) {
  const user = use(promise)

  if (!user) {
    return <AvatarSkeleton $size={loadedProps.size} animated={false} />
  }

  return <UserAvatar {...loadedProps} user={user} />
}
