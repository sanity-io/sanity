import {Heading} from '@astryxdesign/core/Heading'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import * as stylex from '@stylexjs/stylex'
import {useCallback, useEffect, useState} from 'react'
import {useObservable} from 'react-rx'
import {type Observable, of} from 'rxjs'

import {Button} from '../../../../ui-components/button/Button'
import {StudioCard} from '../../../astryx'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {type LoginComponentProps} from '../types'

const styles = stylex.create({
  muted: {color: 'var(--card-muted-fg-color)'},
})

/**
 * An error response from the authorization server (RFC 6749 section 4.1.2.1): the error code,
 * and its human-readable description when the server sent one.
 *
 * @internal
 */
export interface OAuthCallbackError {
  error: string
  description?: string
}

/** @internal */
export interface CreateOAuthLoginComponentOptions {
  /** Starts the authorization request. Navigates away on success. */
  login: (redirectPath: string) => Promise<void>
  /** The authorization server's refusal of this tab's last request, `undefined` when none. */
  callbackError$?: Observable<OAuthCallbackError | undefined>
}

/**
 * The login screen of an OAuth auth store: one button that sends the user to the authorization
 * server. There are no providers to choose from, because the authorization server handles the
 * provider choice itself.
 *
 * @internal
 */
export function createOAuthLoginComponent({
  login,
  callbackError$,
}: CreateOAuthLoginComponentOptions) {
  function OAuthLoginComponent(props: LoginComponentProps) {
    const {t} = useTranslation()
    const callbackError = useObservable(callbackError$ ?? NO_ERROR, undefined)
    // oxlint-disable-next-line no-deprecated -- same fallback as the provider login component
    const redirectPath = props.redirectPath || props.basePath || '/'
    const [isRedirecting, setIsRedirecting] = useState(false)

    // Why sign-in could not start: storage that can't be written, a page without a secure context
    // or a misconfigured redirect URL.
    const [startError, setStartError] = useState<Error | undefined>(undefined)

    // Leaving for the authorization server is a full navigation, but the browser may keep this
    // page in its back/forward cache. If the authorization page fails and the user presses Back,
    // the page is restored as it was, with the button still busy and nothing in flight. The
    // restore fires `pageshow` with `persisted`, so that is when the button is released.
    useEffect(() => {
      const handlePageShow = (event: PageTransitionEvent) => {
        if (event.persisted) setIsRedirecting(false)
      }
      window.addEventListener('pageshow', handlePageShow)
      return () => window.removeEventListener('pageshow', handlePageShow)
    }, [])

    const handleSignIn = useCallback(() => {
      setIsRedirecting(true)
      setStartError(undefined)
      login(redirectPath).catch((err: unknown) => {
        setIsRedirecting(false)
        setStartError(err instanceof Error ? err : new Error(String(err)))
      })
    }, [redirectPath])

    return (
      <VStack gap={5}>
        <Heading level={2} justify="center" hasCapsize>
          {t('login.oauth.title')}
        </Heading>
        {startError && (
          <StudioCard data-testid="oauth-login-error" padding={3} radius={2} tone="critical">
            <VStack gap={2}>
              <Text type="supporting" weight="medium" color="inherit">
                {t('login.oauth.sign-in-failed')}
              </Text>
              <Text type="supporting" color="inherit">
                {startError.message}
              </Text>
            </VStack>
          </StudioCard>
        )}
        {callbackError && (
          <StudioCard data-testid="oauth-login-error" padding={3} radius={2} tone="critical">
            <VStack gap={3}>
              <VStack gap={2}>
                <Text type="supporting" weight="medium" color="inherit">
                  {t('login.oauth.authorization-failed')}
                </Text>
                {callbackError.error === 'invalid_target' ? (
                  // In place of the server's description, which on purpose does not say why it
                  // refused the project, and calls the project a "resource".
                  <Text data-testid="oauth-login-error-hint" type="supporting" color="inherit">
                    {t('login.oauth.invalid-target-hint')}
                  </Text>
                ) : (
                  <Text type="supporting" color="inherit">
                    {callbackError.description ?? callbackError.error}
                  </Text>
                )}
              </VStack>
              {(callbackError.description || callbackError.error === 'invalid_target') && (
                <Text size="xsm" color="inherit" xstyle={styles.muted}>
                  {t('login.oauth.error-code', {code: callbackError.error})}
                </Text>
              )}
            </VStack>
          </StudioCard>
        )}
        <Button
          autoFocus
          // Disabled as well as loading: a second click would start a second authorization
          // request and overwrite the stored verifier of the first.
          disabled={isRedirecting}
          loading={isRedirecting}
          onClick={handleSignIn}
          size="large"
          text={t('login.oauth.sign-in')}
          tone="primary"
          width="fill"
        />
      </VStack>
    )
  }

  return OAuthLoginComponent
}

const NO_ERROR: Observable<OAuthCallbackError | undefined> = of(undefined)
