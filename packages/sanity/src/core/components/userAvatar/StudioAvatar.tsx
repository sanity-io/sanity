import {clsx} from 'clsx'
import {type ComponentProps, type ElementType, useEffect, useState} from 'react'
import {Avatar, Text} from 'ui5'

import {arrow, image, initials as initialsClass, ring, root} from './StudioAvatar.css'

/**
 * Where the presence arrow of an avatar points from.
 *
 * @hidden
 * @beta
 */
export type AvatarPosition = 'inside' | 'top' | 'bottom'

/**
 * The sizes of an avatar: 19, 25, 33 and 49 pixels.
 *
 * @hidden
 * @beta
 */
export type AvatarSize = 0 | 1 | 2 | 3

/**
 * What a user is doing: `online`, `editing` (a dashed ring) or `inactive` (faded).
 *
 * @hidden
 * @beta
 */
export type AvatarStatus = 'online' | 'editing' | 'inactive'

/** The hues a user colour has. @internal */
export type AvatarHue =
  | 'gray'
  | 'blue'
  | 'purple'
  | 'magenta'
  | 'red'
  | 'orange'
  | 'yellow'
  | 'green'
  | 'cyan'

/** `@sanity/ui` 5's avatar has three sizes: the fourth is the root's box alone. */
const SIZE_TO_UI5 = {0: 0, 1: 1, 2: 2, 3: 2} as const

const TEXT_SIZE = {0: 0, 1: 1, 2: 2, 3: 3} as const

/** @internal */
export interface StudioAvatarProps extends Omit<ComponentProps<'div'>, 'color' | 'children'> {
  __unstable_hideInnerStroke?: boolean
  as?: ElementType
  animateArrowFrom?: AvatarPosition
  arrowPosition?: AvatarPosition
  color?: AvatarHue
  /** Shown when there is no image, or it failed to load. */
  initials?: string
  onImageLoadError?: (error: Error) => void
  size?: AvatarSize
  src?: string
  status?: AvatarStatus
}

/**
 * An avatar for a user: their image or initials on their colour, a ring for their status, and an
 * arrow that points at it. `@sanity/ui` 5's `Avatar` draws the image; it shows one letter of a
 * name, so the initials of more than one word, the status ring and the presence arrow are drawn
 * here.
 *
 * @internal
 */
export function StudioAvatar(props: StudioAvatarProps) {
  const {
    __unstable_hideInnerStroke,
    as,
    animateArrowFrom,
    arrowPosition: arrowPositionProp,
    className,
    color = 'gray',
    initials,
    onImageLoadError,
    size = 1,
    src,
    status = 'online',
    title,
    ...rest
  } = props
  const Component = typeof as === 'string' ? (as as 'div') : 'div'
  const [arrowPosition, setArrowPosition] = useState<AvatarPosition>(
    animateArrowFrom || arrowPositionProp || 'inside',
  )
  const [imageFailed, setImageFailed] = useState(false)
  const [prevSrc, setPrevSrc] = useState(src)

  if (prevSrc !== src) {
    setPrevSrc(src)
    if (src) setImageFailed(false)
  }

  useEffect(() => {
    if (arrowPosition === arrowPositionProp) return undefined
    const raf = requestAnimationFrame(() => setArrowPosition(arrowPositionProp ?? 'inside'))
    return () => cancelAnimationFrame(raf)
  }, [arrowPosition, arrowPositionProp])

  const showImage = Boolean(src) && !imageFailed

  return (
    <Component
      data-as={typeof as === 'string' ? as : undefined}
      data-ui="Avatar"
      {...rest}
      aria-label={title}
      className={clsx(root, className)}
      data-arrow-position={arrowPosition}
      data-color={color}
      data-size={size}
      data-status={status}
      role="img"
      title={title}
    >
      <div className={arrow}>
        <svg width="11" height="7" viewBox="0 0 11 7" fill="none" aria-hidden="true">
          <path d="M6.67948 1.50115L11 7L0 7L4.32052 1.50115C4.92109 0.736796 6.07891 0.736795 6.67948 1.50115Z" />
        </svg>
      </div>
      {showImage ? (
        <>
          <Avatar
            aria-hidden="true"
            className={image}
            color={color === 'blue' ? undefined : color}
            data-ui="Avatar.Image"
            name={initials || title || ''}
            onErrorCapture={() => {
              setImageFailed(true)
              onImageLoadError?.(new Error('Avatar: the image failed to load'))
            }}
            size={SIZE_TO_UI5[size]}
            src={src}
          />
          <svg
            className={ring}
            data-status={status}
            viewBox="0 0 2 2"
            fill="none"
            aria-hidden="true"
          >
            {!__unstable_hideInnerStroke && (
              <circle data-inner="" cx="1" cy="1" r="1" vectorEffect="non-scaling-stroke" />
            )}
            <circle data-ring="" cx="1" cy="1" r="1" vectorEffect="non-scaling-stroke" />
          </svg>
        </>
      ) : (
        initials && (
          <figure className={initialsClass}>
            <Text as="span" size={TEXT_SIZE[size]} trim weight="semibold">
              {initials}
            </Text>
          </figure>
        )
      )}
    </Component>
  )
}
