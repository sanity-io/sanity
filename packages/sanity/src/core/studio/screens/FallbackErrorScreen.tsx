/* oxlint-disable i18next/no-literal-string */
import {Box, Code, Container, Flex, Heading, Text, VStack} from '@sanity/ui'

import {toneProps} from '../../../ui-components/tones/tones'
import {ErrorActions} from '../../components/errorActions/ErrorActions'
import {isDev, isProd} from '../../environment'
import {isClientRequestError} from '../requestErrors/classify'

const TIP_SNIPPET = `const {attempt, handle} = useStudioErrorHandler()

// retryable read — the dialog offers "Try again"
const data = await attempt(() => client.fetch(query), {retryable: true})

// or fire-and-surface in a .catch
client.create(doc).catch(handle)`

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
    <Box
      tone="default"
      data-testid="studio-error-screen"
      data-error={message || heading}
      height="100%"
      overflow="auto"
      paddingY={[4, 5, 6, 7]}
      paddingX={4}
    >
      <Flex alignItems="center" height="100%">
        <Container size={3}>
          <VStack gap={6}>
            <VStack gap={4}>
              <Heading as="h1" trim>
                {heading}
              </Heading>
              <Text as="div" trim={true}>
                An error occurred that Sanity Studio was unable to recover from.
              </Text>
              {isProd && (
                <Text as="div" trim={true}>
                  <strong>To report this error,</strong> copy the error details and share them with
                  your development team or Sanity Support.
                </Text>
              )}
              {isDev && (
                <Box border radius={2} overflow="auto" padding={4} tone="critical">
                  <VStack gap={4}>
                    {message && (
                      <Code
                        size={1}
                        style={{
                          fontWeight: 'var(--sui-bold)',
                        }}
                        trim
                      >
                        {message}
                      </Code>
                    )}
                    {stack && (
                      <Code size={1} trim>
                        {stack}
                      </Code>
                    )}
                    {eventId && (
                      <Code size={1} trim>
                        Event ID: {eventId}
                      </Code>
                    )}
                  </VStack>
                </Box>
              )}
              {showRequestErrorTip && (
                <Box border radius={2} padding={4} tone="caution">
                  <VStack gap={3}>
                    <Text size={1} weight="medium" as="div" trim={true} tone="caution">
                      Developer tip
                    </Text>
                    <Text size={1} muted as="div" trim={true} tone="caution">
                      Request errors that the Studio can recover from (network failures, 5xx, 429,
                      session expiry) shouldn&apos;t reach this screen. Handle the error where you
                      issue the request, or delegate it to the Studio&apos;s built-in error UI:
                    </Text>
                    <Box
                      border
                      radius={1}
                      overflow="auto"
                      padding={3}
                      {...toneProps('transparent')}
                    >
                      <Code size={1} trim>
                        {TIP_SNIPPET}
                      </Code>
                    </Box>
                    <Text size={1} muted as="div" trim={true} tone="caution">
                      This tip is only shown in development.
                    </Text>
                  </VStack>
                </Box>
              )}
            </VStack>
            <ErrorActions error={error} eventId={eventId} onRetry={onReset} size="large" />
          </VStack>
        </Container>
      </Flex>
    </Box>
  )
}
