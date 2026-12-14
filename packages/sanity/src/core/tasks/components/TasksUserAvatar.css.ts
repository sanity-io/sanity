import {css} from '#styled-system/css'

const root = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: '50%',
} as const

export const avatarRoot = {
  0: css(root, {minHeight: '{sizes.size.avatar.0}', minWidth: '{sizes.size.avatar.0}'}),
  1: css(root, {minHeight: '{sizes.size.avatar.1}', minWidth: '{sizes.size.avatar.1}'}),
  2: css(root, {minHeight: '{sizes.size.avatar.2}', minWidth: '{sizes.size.avatar.2}'}),
  3: css(root, {minHeight: '{sizes.size.avatar.3}', minWidth: '{sizes.size.avatar.3}'}),
}

export const avatarBorder = css({
  boxShadow: 'inset 0 0 0 1px var(--card-border-color)',
})

export const avatarRemoveBg = css({
  '--card-avatar-gray-bg-color': 'transparent',
})
