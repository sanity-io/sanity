import {clsx} from 'clsx'
import {type ElementType, useEffect, useState} from 'react'

import {type Responsive} from '../../props'
import {Label} from '../../typography/Label/Label'
import {resolveKitProps} from '../../typography/resolveKitProps'
import {avatarSize} from '../avatarSize.css'
import {type Polymorphic} from '../types'
import {
  arrow,
  color as colorClasses,
  image,
  initials as initialsClass,
  root,
  stroke,
  strokeInner,
  strokeOuter,
} from './Avatar.css'

const defs = {size: avatarSize}

/** @public */
export type AvatarPosition = 'top' | 'bottom' | 'inside'
/** @public */
export type AvatarSize = 0 | 1 | 2 | 3
/** @public */
export type AvatarStatus = 'online' | 'editing' | 'inactive'
/** The hues an avatar can take. @public */
export type AvatarColor =
  | 'gray'
  | 'blue'
  | 'purple'
  | 'magenta'
  | 'red'
  | 'orange'
  | 'yellow'
  | 'green'
  | 'cyan'

/** @public */
export interface AvatarOwnProps {
  /** Hides the ring over the image that separates it from the background. @beta */
  __unstable_hideInnerStroke?: boolean
  /** Where the arrow starts before it moves to `arrowPosition` */
  animateArrowFrom?: AvatarPosition
  arrowPosition?: AvatarPosition
  color?: AvatarColor
  /** Shown instead of the image when there is none, or when it fails to load */
  initials?: string
  onImageLoadError?: (event: Error) => void
  size?: Responsive<AvatarSize>
  src?: string
  /** The status of the entity this avatar represents. @alpha */
  status?: AvatarStatus
  title?: string
}

/** @public */
export type AvatarProps<E extends ElementType = 'div'> = Polymorphic<AvatarOwnProps, E>

/** The initials use the label scale: the size of the avatar maps to a label size */
function initialsSize(size: AvatarSize): 0 | 1 | 3 | 5 {
  return size === 1 ? 1 : size === 2 ? 3 : size === 3 ? 5 : 0
}

/**
 * Represents a person or another agent: their image, or their initials on a hue.
 * @public
 */
export function Avatar<E extends ElementType = 'div'>({
  __unstable_hideInnerStroke,
  animateArrowFrom,
  arrowPosition: arrowPositionProp,
  as: asProp,
  className: classNameProp,
  color = 'gray',
  initials,
  onImageLoadError,
  size = 1,
  src,
  status = 'online',
  title,
  ...props
}: AvatarProps<E>) {
  const Component: ElementType = asProp || 'div'
  const sizes = Array.isArray(size) ? size : [size]

  const [arrowPosition, setArrowPosition] = useState<AvatarPosition>(
    animateArrowFrom || arrowPositionProp || 'inside',
  )
  const [failedSrc, setFailedSrc] = useState<string | undefined>()
  const imageFailed = failedSrc !== undefined && failedSrc === src

  // Animates the arrow from `animateArrowFrom` to `arrowPosition` in the next frame
  useEffect(() => {
    if (arrowPosition === arrowPositionProp) return undefined
    const raf = requestAnimationFrame(() => setArrowPosition(arrowPositionProp ?? 'inside'))
    return () => cancelAnimationFrame(raf)
  }, [arrowPosition, arrowPositionProp])

  const {className, rest, style} = resolveKitProps({...props, className: classNameProp, size}, defs)

  return (
    <Component
      data-as={typeof Component === 'string' ? Component : undefined}
      data-ui="Avatar"
      data-color={color}
      data-size={sizes.join(',')}
      {...rest}
      aria-label={title}
      className={clsx(root, colorClasses[color], className)}
      data-arrow-position={arrowPosition}
      data-status={status}
      style={style}
      title={title}
    >
      <div className={arrow}>
        <svg width="11" height="7" viewBox="0 0 11 7" fill="none">
          <path d="M6.67948 1.50115L11 7L0 7L4.32052 1.50115C4.92109 0.736796 6.07891 0.736795 6.67948 1.50115Z" />
        </svg>
      </div>

      {!imageFailed && src && (
        <>
          <img
            alt=""
            className={image}
            draggable={false}
            onError={() => {
              setFailedSrc(src)
              onImageLoadError?.(new Error('Avatar: the image failed to load'))
            }}
            src={src}
          />
          <svg className={stroke} viewBox="0 0 2 2" fill="none">
            {!__unstable_hideInnerStroke && (
              <circle
                className={strokeInner}
                cx="1"
                cy="1"
                r="1"
                vectorEffect="non-scaling-stroke"
              />
            )}
            <circle className={strokeOuter} cx="1" cy="1" r="1" vectorEffect="non-scaling-stroke" />
          </svg>
        </>
      )}

      {(imageFailed || !src) && initials && (
        <div className={initialsClass}>
          <Label as="span" size={sizes.map(initialsSize)} weight="medium">
            {initials}
          </Label>
        </div>
      )}
    </Component>
  )
}
