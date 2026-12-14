import {AvatarGroup, AvatarGroupOverflow} from '@astryxdesign/core/AvatarGroup'
import * as stylex from '@stylexjs/stylex'
import sortBy from 'lodash-es/sortBy.js'
import uniqBy from 'lodash-es/uniqBy.js'
import {memo, useCallback, use, useId, useMemo, useState} from 'react'
import {FormFieldPresenceContext} from 'sanity/_singletons'

import {type AvatarPosition, UserAvatar} from '../components/userAvatar/UserAvatar'
import {AVATAR_DISTANCE, AVATAR_SIZE, DEFAULT_MAX_AVATARS_FIELDS} from './constants'
import {usePresenceReporter} from './overlay/tracker'
import {PresenceTooltip} from './PresenceTooltip'
import {type FormNodePresence} from './types'
import {splitRight} from './utils'

const styles = stylex.create({
  wrapper: {
    display: 'flex',
  },
  spacer: {
    flex: 1,
    minWidth: 0,
  },
  innerBox: {
    display: 'flex',
    flexDirection: 'row-reverse',
    minWidth: 23,
    verticalAlign: 'top',
  },
  avatar: {
    position: 'absolute',
    transitionProperty: 'transform',
    transitionDuration: '200ms',
    transitionTimingFunction: 'cubic-bezier(0.85, 0, 0.15, 1)',
  },
})

/** @internal */
export interface FieldPresenceInnerProps {
  maxAvatars?: number
  presence: FormNodePresence[]
  stack?: boolean
  position?: AvatarPosition
  animateArrowFrom?: AvatarPosition
}

/** @internal */
export const FieldPresenceInner = memo(function FieldPresenceInner({
  presence,
  position = 'inside',
  animateArrowFrom = 'inside',
  maxAvatars = DEFAULT_MAX_AVATARS_FIELDS,
  stack = true,
}: FieldPresenceInnerProps) {
  const uniquePresence = uniqBy(presence || [], (item) => item.user.id)
  const sorted = sortBy(uniquePresence, (_presence) => _presence.user.id)
  const [hidden, visible] = stack ? splitRight(sorted, maxAvatars) : [[], sorted]

  const avatars = [
    ...visible.reverse().map((_visible) => ({
      key: _visible.user.id,
      element: (
        <UserAvatar
          animateArrowFrom={animateArrowFrom}
          position={position}
          status="online"
          user={_visible.user}
        />
      ),
    })),
    hidden.length >= 2
      ? {
          key: 'counter',
          element: (
            <AvatarGroup size={24}>
              <AvatarGroupOverflow count={hidden.length} data-testid="avatar-counter">
                {hidden.length}
              </AvatarGroupOverflow>
            </AvatarGroup>
          ),
        }
      : null,
  ].filter(Boolean)

  return (
    <div {...stylex.props(styles.wrapper)}>
      <div {...stylex.props(styles.spacer)} />

      <div {...stylex.props(styles.innerBox)} style={{height: AVATAR_SIZE}}>
        {avatars.map(
          (av, i) =>
            av && (
              <div
                key={av.key}
                {...stylex.props(styles.avatar)}
                style={{
                  transform: `translate3d(${-i * (AVATAR_SIZE + AVATAR_DISTANCE)}px, 0px, 0px)`,
                  zIndex: 100 - i,
                }}
              >
                {av.element}
              </div>
            ),
        )}
      </div>
    </div>
  )
})

/** @internal */
export interface FieldPresenceProps {
  presence: FormNodePresence[]
  maxAvatars: number
  /**
   * The presence overlay draws the avatars where this component's placeholder was last measured,
   * and it re-measures when this component re-renders (the reporter publishes on every render).
   * Pass a value that changes whenever the surrounding layout moves the placeholder without
   * otherwise re-rendering this component (e.g. a field header making room for its actions on
   * hover): the changed prop is enough to trigger the re-render, it is not read.
   */
  layoutKey?: string
}

/** @internal */
export function FieldPresence(props: FieldPresenceProps) {
  const contextPresence = use(FormFieldPresenceContext)
  const {presence = contextPresence, maxAvatars = DEFAULT_MAX_AVATARS_FIELDS} = props
  const [element, setElement] = useState<HTMLDivElement | null>(null)

  const reporterId = useId()
  const reporterGetSnapshot = useCallback(
    () => ({presence, element, maxAvatars}),
    [element, maxAvatars, presence],
  )
  usePresenceReporter(element ? reporterId : null, reporterGetSnapshot)

  const uniquePresence = useMemo(() => uniqBy(presence || [], (item) => item.user.id), [presence])

  return (
    <PresenceTooltip items={uniquePresence}>
      <div
        ref={setElement}
        {...stylex.props(styles.wrapper)}
        style={{minHeight: AVATAR_SIZE, minWidth: AVATAR_SIZE}}
      />
    </PresenceTooltip>
  )
}

/**
 * @internal
 * @hidden
 * @deprecated Use `FieldPresence` instead
 * @alias
 */
export const FieldPresenceWithOverlay = FieldPresence
