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
    boxSizing: 'border-box',
    display: 'flex',
    justifyContent: 'flex-end',
    marginLeft: 'var(--small-padding)',
    minHeight: 'var(--avatar-height)',
    width: '77px',
  },
  singleAvatar: {
    maxWidth: '23px',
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
      {...stylex.props(
        styles.root,
        maxAvatars === 1 && styles.singleAvatar,
        position === 'top' && styles.top,
        position === 'bottom' && styles.bottom,
      )}
      data-max-avatars={maxAvatars}
      data-position={position}
    >
      {children}
    </div>
  )
}
