import {HStack} from '@astryxdesign/core/HStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

import {TasksUserAvatar} from '../TasksUserAvatar'

const styles = stylex.create({
  avatar: {
    marginRight: primitives['--sanity-space-3'],
  },
  avatarPaddingTop: (index: number) => ({
    paddingTop: `var(--sanity-space-${index})`,
  }),
  children: {
    flexBasis: '0%',
    flexGrow: 1,
    height: '100%',
  },
  childrenContainer: {
    width: '100%',
  },
})

interface ActivityItemProps {
  userId: string
  children: React.ReactNode
  /** A theme space index. */
  avatarPaddingTop?: number
}
export function ActivityItem({avatarPaddingTop = 1, userId, children}: ActivityItemProps) {
  return (
    <HStack>
      <div {...stylex.props(styles.avatar, styles.avatarPaddingTop(avatarPaddingTop))}>
        <TasksUserAvatar user={{id: userId}} size={0} />
      </div>
      <HStack align="center" xstyle={styles.children}>
        <div {...stylex.props(styles.childrenContainer)}>{children}</div>
      </HStack>
    </HStack>
  )
}
