/* oxlint-disable i18next/no-literal-string,@sanity/i18n/no-attribute-string-literals */
import {SyncIcon} from '@sanity/icons/Sync'
import {Card, Inline} from '@sanity/ui'
import {useEffect, useMemo} from 'react'
import {useSyncObservable} from 'react-rx'
import {of, take, timer} from 'rxjs'
import {map} from 'rxjs/operators'
import {Heading, Code, Text, Container, VStack, Flex} from 'ui5'

import {Button} from '../../../ui-components/button/Button'
import {isDev} from '../../environment'
import {reloadStudio} from '../reloadStudio'

const COUNTDOWN_SECONDS = 5
export function ImportErrorScreen(props: {error: Error; eventId?: string; autoReload?: boolean}) {
  const {error, eventId, autoReload} = props

  // Kept synchronous: the countdown drives the imperative auto-reload effect
  // below, so a deferred value lagging real time could fire the reload late
  // or transiently miss the threshold.
  const countdownSeconds = useSyncObservable(
    useMemo(
      () =>
        autoReload
          ? timer(0, 1_000).pipe(
              take(COUNTDOWN_SECONDS + 1),
              map((seconds) => COUNTDOWN_SECONDS - seconds),
            )
          : of(0),
      [autoReload],
    ),
    COUNTDOWN_SECONDS,
  )

  useEffect(() => {
    if (autoReload && countdownSeconds < 1) reloadStudio()
  }, [autoReload, countdownSeconds])

  return (
    <Card
      data-testid="studio-error-screen"
      data-error={error.message || 'Import error'}
      height="fill"
      overflow="auto"
      paddingY={[4, 5, 6, 7]}
      paddingX={4}
      sizing="border"
    >
      <Flex alignItems="center" height="100%">
        <Container size={3}>
          <VStack gap={6}>
            <VStack gap={4}>
              <Heading as="h1" trim>
                Import error
              </Heading>
              <Text as="div" trim={true}>
                An error occurred during dynamic import.
              </Text>
              {isDev && (
                <Card border radius={2} overflow="auto" padding={4} tone="critical">
                  <VStack gap={4}>
                    {error.message && (
                      <Code
                        size={1}
                        style={{
                          fontWeight: 'var(--sui-weight-bold)',
                        }}
                        trim
                      >
                        {error.message}
                      </Code>
                    )}
                    {error.stack && (
                      <Code size={1} trim>
                        {error.stack}
                      </Code>
                    )}
                    {eventId && (
                      <Code size={1} trim>
                        Event ID: {eventId}
                      </Code>
                    )}
                  </VStack>
                </Card>
              )}
              {autoReload ? (
                <Text muted as="div" trim={true}>
                  Reloading {countdownSeconds <= 0 ? 'now' : `in ${countdownSeconds}s`}…
                </Text>
              ) : null}
              <Inline gap={3}>
                <Button
                  onClick={reloadStudio}
                  text={autoReload ? 'Reload now' : 'Reload'}
                  tone="primary"
                  icon={SyncIcon}
                  size="large"
                />
              </Inline>
            </VStack>
          </VStack>
        </Container>
      </Flex>
    </Card>
  )
}
