import {HStack} from '@astryxdesign/core/HStack'
import {type ReactNode} from 'react'

import {cx} from '../util/cx'
import * as styles from './redesign.module.css'

/**
 * The bottom action bar of the request panel. Fetch comes first, then Live fetch, as the classic
 * tool's Fetch and Listen buttons led its footer; the request chips sit at the right end.
 */
export function ActionRail({children, testId}: {children: ReactNode; testId: string}) {
  return (
    <HStack
      align="center"
      className={cx(styles.actionRail, styles.bottomBar)}
      data-testid={testId}
      gap={2}
      justify="end"
      paddingInline={2}
    >
      {children}
    </HStack>
  )
}
