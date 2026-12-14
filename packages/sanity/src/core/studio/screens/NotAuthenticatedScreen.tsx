import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {getProviderTitle} from '@sanity/access-ui'
/* oxlint-disable i18next/no-literal-string */
import * as stylex from '@stylexjs/stylex'
import {useCallback} from 'react'
import {useObservable} from 'react-rx'

import {Dialog} from '../../../ui-components/dialog/Dialog'
import {StudioCard} from '../../astryx'
import {useActiveWorkspace} from '../activeWorkspaceMatcher/useActiveWorkspace'

const styles = stylex.create({
  card: {height: '100%'},
})

export function NotAuthenticatedScreen() {
  const {activeWorkspace} = useActiveWorkspace()

  const handleLogout = useCallback(() => {
    void activeWorkspace.auth.logout?.()
  }, [activeWorkspace])

  const currentUser = useObservable(activeWorkspace.auth.state, null)?.currentUser

  const providerTitle = getProviderTitle(currentUser?.provider)
  const providerHelp = providerTitle ? ` through ${providerTitle}` : ''

  return (
    <StudioCard xstyle={styles.card}>
      <Dialog
        id="not-authorized-dialog"
        header="Not authorized"
        width={1}
        footer={{
          confirmButton: {
            text: 'Sign out',
            onClick: handleLogout,
            tone: 'default',
          },
        }}
      >
        <VStack gap={5}>
          <Text as="div" hasCapsize>
            You are not authorized to access this studio. Please contact someone with access to
            invite you to this project.
          </Text>

          <Text as="div" hasCapsize>
            If you think this is an error, verify that you are signed in with the correct account.
            You are currently signed in as{' '}
            <strong>
              {currentUser?.name} ({currentUser?.email})
            </strong>
            {providerHelp}.
          </Text>
        </VStack>
      </Dialog>
    </StudioCard>
  )
}
