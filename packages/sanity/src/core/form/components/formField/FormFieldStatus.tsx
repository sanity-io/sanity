import * as stylex from '@stylexjs/stylex'
import {type ReactNode} from 'react'

/** @internal */
export interface FieldStatusProps {
  children?: ReactNode
  maxAvatars?: number
  position?: 'top' | 'bottom'
}

const styles = stylex.create({
  root: {
    display: 'flex',
    justifyContent: 'flex-end',
    boxSizing: 'border-box',
    minHeight: 'var(--avatar-height)',
    width: 77,
    marginLeft: 'var(--small-padding)',
  },
  singleAvatar: {
    maxWidth: 23,
  },
  top: {
    alignSelf: 'flex-start',
  },
  bottom: {
    alignSelf: 'flex-end',
  },
})

/** @internal */
export function FormFieldStatus({children, maxAvatars, position = 'bottom'}: FieldStatusProps) {
  return (
    <div
      data-max-avatars={maxAvatars}
      data-position={position}
      {...stylex.props(
        styles.root,
        maxAvatars === 1 && styles.singleAvatar,
        position === 'top' && styles.top,
        position === 'bottom' && styles.bottom,
      )}
    >
      {children}
    </div>
  )
}
