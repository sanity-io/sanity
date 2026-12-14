import {css} from '#styled-system/css'

// A kit `Skeleton` sets its own `border-radius`, so the rules double the class
export const avatarSkeleton = css({
  '&&': {
    borderRadius: '50%',
  },
})

export const avatarSkeletonSize = {
  0: css({'&&': {width: '{sizes.size.avatar.0}', height: '{sizes.size.avatar.0}'}}),
  1: css({'&&': {width: '{sizes.size.avatar.1}', height: '{sizes.size.avatar.1}'}}),
  2: css({'&&': {width: '{sizes.size.avatar.2}', height: '{sizes.size.avatar.2}'}}),
  3: css({'&&': {width: '{sizes.size.avatar.3}', height: '{sizes.size.avatar.3}'}}),
} as const
