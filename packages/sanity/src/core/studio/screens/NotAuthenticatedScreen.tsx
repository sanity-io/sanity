import {getProviderTitle} from '@sanity/access-ui'
import {useCallback} from 'react'
import {useObservable} from 'react-rx'

import {LazyDialog as Dialog} from '../../../ui-components/dialog/LazyDialog'
/* oxlint-disable i18next/no-literal-string */
import {Card, Text, VStack} from '../../../ui-kit'
import {useActiveWorkspace} from '../activeWorkspaceMatcher/useActiveWorkspace'

export function NotAuthenticatedScreen() {
  const {activeWorkspace} = useActiveWorkspace()

  const handleLogout = useCallback(() => {
    void activeWorkspace.auth.logout?.()
  }, [activeWorkspace])

  const currentUser = useObservable(activeWorkspace.auth.state, null)?.currentUser

  const providerTitle = getProviderTitle(currentUser?.provider)
  const providerHelp = providerTitle ? ` through ${providerTitle}` : ''

  return (
    <Card height="fill">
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
        <VStack gap={4}>
          <Text as="div" trim={true}>
            You are not authorized to access this studio. Please contact someone with access to
            invite you to this project.
          </Text>

          <Text as="div" trim={true}>
            If you think this is an error, verify that you are signed in with the correct account.
            You are currently signed in as{' '}
            <strong>
              {currentUser?.name} ({currentUser?.email})
            </strong>
            {providerHelp}.
          </Text>
        </VStack>
      </Dialog>
    </Card>
  )
}
