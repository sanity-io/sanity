import * as stylex from '@stylexjs/stylex'

import {Box, Flex} from '../../../../kit'
import {TasksUserAvatar} from '../TasksUserAvatar'

const styles = stylex.create({
  activityChildrenRoot: {
    height: '100%',
  },
  activityItemChildrenContainer: {
    width: '100%',
  },
})

interface ActivityItemProps {
  userId: string
  children: React.ReactNode
  avatarPaddingTop?: number
}
export function ActivityItem({avatarPaddingTop = 1, userId, children}: ActivityItemProps) {
  return (
    <Flex>
      <Box marginRight={3} paddingTop={avatarPaddingTop}>
        <TasksUserAvatar user={{id: userId}} size={0} />
      </Box>
      <Flex alignItems="center" flexBasis="0%" flexGrow={1} xstyle={styles.activityChildrenRoot}>
        <div {...stylex.props(styles.activityItemChildrenContainer)}>{children}</div>
      </Flex>
    </Flex>
  )
}
