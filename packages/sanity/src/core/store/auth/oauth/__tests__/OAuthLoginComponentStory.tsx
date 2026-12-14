import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import * as stylex from '@stylexjs/stylex'
import {of} from 'rxjs'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {StudioCard} from '../../../../astryx'
import {createOAuthLoginComponent} from '../createOAuthLoginComponent'

const styles = stylex.create({
  card: {maxWidth: 360},
})

// The authorization server never answers here, so a click leaves the button in its redirecting
// state instead of navigating away.
const OAuthLoginComponent = createOAuthLoginComponent({login: () => new Promise(() => {})})

const InvalidTargetLogin = createOAuthLoginComponent({
  login: () => new Promise(() => {}),
  callbackError$: of({error: 'invalid_target'}),
})

const AuthorizationRefusedLogin = createOAuthLoginComponent({
  login: () => new Promise(() => {}),
  callbackError$: of({
    description: 'The resource owner denied the request.',
    error: 'access_denied',
  }),
})

const GenericCallbackLogin = createOAuthLoginComponent({
  login: () => new Promise(() => {}),
  callbackError$: of({error: 'temporarily_unavailable'}),
})

/**
 * Chromatic sentinel for the login screen of a Studio that signs in with OAuth
 * (`auth.experimental_oauth`): the heading and the full-width sign-in button, idle or redirecting.
 * Shared with Storybook via a thin CSF wrapper.
 */
export function OAuthLoginComponentStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <StudioCard padding={4} xstyle={styles.card}>
        <OAuthLoginComponent projectId="test-project" redirectPath="/" />
      </StudioCard>
    </TestWrapper>
  )
}

/**
 * Chromatic sentinel for the critical error Cards on that same screen: the
 * studio-authored invalid_target hint plus error code, a server description
 * plus error code, and a generic code-only body with no muted code line.
 */
export function OAuthLoginErrorsStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <StudioCard padding={4} xstyle={styles.card}>
        <VStack gap={5}>
          <VStack gap={2}>
            <Text as="div" color="secondary" type="label" hasCapsize>
              invalid target
            </Text>
            <InvalidTargetLogin projectId="test-project" redirectPath="/" />
          </VStack>
          <VStack gap={2}>
            <Text as="div" color="secondary" type="label" hasCapsize>
              authorization refused
            </Text>
            <AuthorizationRefusedLogin projectId="test-project" redirectPath="/" />
          </VStack>
          <VStack gap={2}>
            <Text as="div" color="secondary" type="label" hasCapsize>
              generic callback error
            </Text>
            <GenericCallbackLogin projectId="test-project" redirectPath="/" />
          </VStack>
        </VStack>
      </StudioCard>
    </TestWrapper>
  )
}
