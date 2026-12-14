import {VStack} from '@astryxdesign/core/VStack'
import * as stylex from '@stylexjs/stylex'

import {StudioCard} from '../../astryx'
import {WorkspaceAuth} from '../components/navbar/workspace/WorkspaceAuth/WorkspaceAuth'
import {LoggedOutToast} from './LoggedOutToast'

const styles = stylex.create({
  card: {height: '100%'},
})

export function AuthenticateScreen() {
  return (
    <StudioCard overflow="auto" paddingX={4} xstyle={styles.card}>
      {/* Fires a toast if the studio logged the user out (e.g. expired session) */}
      <LoggedOutToast />
      <VStack align="center" justify="center" height="100%" paddingBlockStart={5}>
        <WorkspaceAuth />
      </VStack>
    </StudioCard>
  )
}
