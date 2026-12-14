import {Avatar, AvatarStatusDot} from '@astryxdesign/core/Avatar'
import {Skeleton} from '@astryxdesign/core/Skeleton'
import {type User} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {
  type ComponentProps,
  type CSSProperties,
  type HTMLProps,
  type RefAttributes,
  Suspense,
  use,
  useEffect,
  useMemo,
  useState,
} from 'react'
import {type ObservablePromise, useObservablePromise} from 'react-rx'
import {catchError, type Observable, of} from 'rxjs'

import {Tooltip} from '../../../ui-components/tooltip/Tooltip'
import {useUserStore} from '../../store/datastores'
import {useCurrentUser} from '../../store/user/hooks'
import {getUserFromCurrentUser, type UserStore} from '../../store/user/userStore'
import {useUserColor} from '../../user-color/hooks'
import {createObservableCache} from '../../util/createObservableCache'
import {isRecord} from '../../util/isRecord'

/**
 * Where an avatar's arrow points.
 *
 * @hidden
 * @beta
 */
export type AvatarPosition = 'top' | 'bottom' | 'inside'

/**
 * The size of an avatar: an index into the avatar sizes of the theme.
 *
 * @hidden
 * @beta
 */
export type AvatarSize = 0 | 1 | 2 | 3

/**
 * The presence status of an avatar.
 *
 * @hidden
 * @beta
 */
export type AvatarStatus = 'online' | 'editing' | 'inactive'

/** Astryx takes avatar sizes in the pixel steps of its own scale, the nearest to the theme's. */
const ASTRYX_SIZES = {0: 20, 1: 24, 2: 32, 3: 48} as const

const styles = stylex.create({
  // Block-level, as v4's avatar was: an inline one sits on the text baseline of the box around it,
  // which grows that box by the descender and puts the avatar off its centre
  root: {
    display: 'flex',
  },
  inactive: {
    opacity: 0.5,
  },
  withArrow: {
    display: 'inline-flex',
    position: 'relative',
  },
  // The arrow v4 drew beside an avatar whose user is above or below the visible area
  arrow: {
    left: '50%',
    pointerEvents: 'none',
    position: 'absolute',
  },
  arrowTop: {
    bottom: '100%',
    transform: 'translateX(-50%)',
  },
  arrowBottom: {
    top: '100%',
    transform: 'translateX(-50%) rotate(180deg)',
  },
})

const ARROW_PATH =
  'M6.67948 1.50115L11 7L0 7L4.32052 1.50115C4.92109 0.736796 6.07891 0.736795 6.67948 1.50115Z'

const AVATAR_PX = {0: 19, 1: 25, 2: 33, 3: 49} as const

/** The skeleton holds still: Astryx's own pulse has no off switch, and `animated` is v4's. */
const skeletonStyles = stylex.create({
  still: {animationName: 'none', opacity: 0.25},
})

/**
 * @beta
 */
type AvatarSkeletonProps = {
  $size?: AvatarSize
  /** Whether the skeleton pulses (default `false`, as in `@sanity/ui` 4). */
  animated?: boolean
  /** Milliseconds to wait before the skeleton shows. */
  delay?: number
} & Omit<HTMLProps<HTMLDivElement>, 'height' | 'ref' | 'width' | 'size' | 'as' | 'children'> &
  RefAttributes<HTMLDivElement> &
  Record<`data-${string}`, string | number | boolean | undefined>

/**
 * A loading skeleton element representing a user avatar
 * @beta
 */
export function AvatarSkeleton(props: AvatarSkeletonProps) {
  const {$size, animated = false, delay, className, ref, style, ...rest} = props
  const index = $size ?? 1
  const size = AVATAR_PX[index] ?? AVATAR_PX[1]
  const [isDelayed, setIsDelayed] = useState(Boolean(delay))
  useEffect(() => {
    if (!delay) return undefined
    const timer = setTimeout(() => setIsDelayed(false), delay)
    return () => clearTimeout(timer)
  }, [delay])

  return (
    <Skeleton
      data-size={index}
      data-testid="avatar-skeleton"
      {...(rest as Omit<ComponentProps<typeof Skeleton>, 'ref'>)}
      className={className}
      height={size}
      radius="rounded"
      ref={ref}
      style={isDelayed ? {...style, visibility: 'hidden'} : style}
      width={size}
      xstyle={animated ? undefined : skeletonStyles.still}
    />
  )
}

/**
 * @hidden
 * @beta
 */
export interface UserAvatarProps {
  __unstable_hideInnerStroke?: boolean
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

const LEGACY_TO_UI_AVATAR_SIZES: {[key: string]: AvatarSize | undefined} = {
  small: 0,
  medium: 1,
  large: 2,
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
  const {
    ref,
    user,
    __unstable_hideInnerStroke: _hideInnerStroke,
    animateArrowFrom: _animateArrowFrom,
    hideTitle,
    position,
    size = 1,
    status,
    tone,
    withTooltip: _withTooltip,
    ...restProps
  } = props
  const userColor = useUserColor(user.id)
  // The colours of the user reach Astryx's avatar as the theme colours its fallback paints with
  const colorStyle = {
    '--color-neutral': userColor.background,
    '--color-text-primary': userColor.text,
  } as CSSProperties

  const avatar = (
    // React can suspend on the `<img>` that `Avatar` renders until the image has loaded
    <Suspense fallback={<AvatarSkeleton $size={size} animated />}>
      <Avatar
        {...restProps}
        // Astryx's avatar has no `title` prop, but passes it on to its element
        {...{title: hideTitle ? undefined : user.displayName}}
        data-arrow-position={position}
        data-legacy-tone={tone}
        // Names the avatar as on v4, for the shared e2e specs
        data-ui="Avatar"
        name={user?.displayName}
        ref={ref}
        size={ASTRYX_SIZES[size] ?? ASTRYX_SIZES[1]}
        src={user?.imageUrl}
        status={status === 'editing' ? <AvatarStatusDot variant="success" /> : undefined}
        style={colorStyle}
        tooltip={false}
        xstyle={[styles.root, status === 'inactive' && styles.inactive]}
      />
    </Suspense>
  )

  if (position !== 'top' && position !== 'bottom') return avatar

  return (
    <span {...stylex.props(styles.withArrow)}>
      {avatar}
      <svg
        aria-hidden
        fill="none"
        height="7"
        viewBox="0 0 11 7"
        width="11"
        {...stylex.props(styles.arrow, position === 'top' ? styles.arrowTop : styles.arrowBottom)}
      >
        <path d={ARROW_PATH} fill={userColor.background} />
      </svg>
    </span>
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
