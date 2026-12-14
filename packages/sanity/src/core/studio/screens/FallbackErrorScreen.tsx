/* oxlint-disable i18next/no-literal-string */
import {CodeBlock} from '@astryxdesign/core/CodeBlock'
import {Heading} from '@astryxdesign/core/Heading'
import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

import {StudioCard} from '../../astryx'
import {ErrorActions} from '../../components/errorActions/ErrorActions'
import {isDev, isProd} from '../../environment'
import {isClientRequestError} from '../requestErrors/classify'

const TIP_SNIPPET = `const {attempt, handle} = useStudioErrorHandler()

// retryable read — the dialog offers "Try again"
const data = await attempt(() => client.fetch(query), {retryable: true})

// or fire-and-surface in a .catch
client.create(doc).catch(handle)`

const styles = stylex.create({
  screen: {height: '100%'},
  sections: {gap: primitives['--sanity-space-6']},
  container: {maxWidth: primitives['--sanity-container-3'], width: '100%', marginInline: 'auto'},
  message: {fontWeight: 700, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere'},
  muted: {color: 'var(--card-muted-fg-color)'},
})

export function FallbackErrorScreen(props: {
  error: Error
  eventId?: string
  heading?: string
  onReset: () => void
}) {
  const {error, eventId, heading = 'An error occurred', onReset} = props
  const message = error?.message
  const stack = typeof error?.stack === 'string' && error?.stack

  // Dev-only nudge: an uncaught request error reached the boundary, which
  // means it wasn't handled locally or delegated to the studio. Point the
  // author at the opt-in so transient failures stop crashing the studio.
  const showRequestErrorTip = isDev && isClientRequestError(error)

  return (
    <StudioCard
      data-testid="studio-error-screen"
      data-error={message || heading}
      overflow="auto"
      paddingY={[4, 5, 6, 7]}
      paddingX={4}
      xstyle={styles.screen}
    >
      <HStack align="center" height="100%">
        <div {...stylex.props(styles.container)}>
          <VStack xstyle={styles.sections}>
            <VStack gap={5}>
              <Heading level={1} hasCapsize>
                {heading}
              </Heading>
              <Text as="div" hasCapsize>
                An error occurred that Sanity Studio was unable to recover from.
              </Text>
              {isProd && (
                <Text as="div" hasCapsize>
                  <strong>To report this error,</strong> copy the error details and share them with
                  your development team or Sanity Support.
                </Text>
              )}
              {isDev && (
                <StudioCard border radius={2} overflow="auto" padding={4} tone="critical">
                  <VStack gap={5}>
                    {message && (
                      <Text as="div" type="code" size="xsm" xstyle={styles.message} hasCapsize>
                        {message}
                      </Text>
                    )}
                    {stack && (
                      <CodeBlock
                        code={stack}
                        hasCopyButton={false}
                        hasLanguageLabel={false}
                        container="section"
                        width="100%"
                      />
                    )}
                    {eventId && (
                      <Text as="div" type="code" size="xsm" hasCapsize>
                        Event ID: {eventId}
                      </Text>
                    )}
                  </VStack>
                </StudioCard>
              )}
              {showRequestErrorTip && (
                <StudioCard border radius={2} padding={4} tone="caution">
                  <VStack gap={3}>
                    <Text type="supporting" weight="medium" as="div" color="inherit" hasCapsize>
                      Developer tip
                    </Text>
                    <Text
                      type="supporting"
                      as="div"
                      color="inherit"
                      xstyle={styles.muted}
                      hasCapsize
                    >
                      Request errors that the Studio can recover from (network failures, 5xx, 429,
                      session expiry) shouldn&apos;t reach this screen. Handle the error where you
                      issue the request, or delegate it to the Studio&apos;s built-in error UI:
                    </Text>
                    <StudioCard border radius={1} overflow="auto" padding={3} tone="transparent">
                      <CodeBlock
                        code={TIP_SNIPPET}
                        hasCopyButton={false}
                        hasLanguageLabel={false}
                        container="section"
                        width="100%"
                      />
                    </StudioCard>
                    <Text
                      type="supporting"
                      as="div"
                      color="inherit"
                      xstyle={styles.muted}
                      hasCapsize
                    >
                      This tip is only shown in development.
                    </Text>
                  </VStack>
                </StudioCard>
              )}
            </VStack>
            <ErrorActions error={error} eventId={eventId} onRetry={onReset} size="large" />
          </VStack>
        </div>
      </HStack>
    </StudioCard>
  )
}
