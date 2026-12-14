/* oxlint-disable i18next/no-literal-string,@sanity/i18n/no-attribute-string-literals */
import {CodeBlock} from '@astryxdesign/core/CodeBlock'
import {Heading} from '@astryxdesign/core/Heading'
import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {SyncIcon} from '@sanity/icons/Sync'
import * as stylex from '@stylexjs/stylex'
import {useEffect, useMemo} from 'react'
import {useSyncObservable} from 'react-rx'
import {of, take, timer} from 'rxjs'
import {map} from 'rxjs/operators'

import {Button} from '../../../ui-components/button/Button'
import {StudioCard} from '../../astryx'
import {isDev} from '../../environment'
import {reloadStudio} from '../reloadStudio'

const COUNTDOWN_SECONDS = 5

const styles = stylex.create({
  screen: {height: '100%'},
  sections: {gap: primitives['--sanity-space-6']},
  container: {maxWidth: primitives['--sanity-container-3'], width: '100%', marginInline: 'auto'},
  message: {fontWeight: 700, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere'},
})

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
    <StudioCard
      data-testid="studio-error-screen"
      data-error={error.message || 'Import error'}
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
                Import error
              </Heading>
              <Text as="div" hasCapsize>
                An error occurred during dynamic import.
              </Text>
              {isDev && (
                <StudioCard border radius={2} overflow="auto" padding={4} tone="critical">
                  <VStack gap={5}>
                    {error.message && (
                      <Text as="div" type="code" size="xsm" xstyle={styles.message} hasCapsize>
                        {error.message}
                      </Text>
                    )}
                    {error.stack && (
                      <CodeBlock
                        code={error.stack}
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
              {autoReload ? (
                <Text color="secondary" as="div" hasCapsize>
                  Reloading {countdownSeconds <= 0 ? 'now' : `in ${countdownSeconds}s`}…
                </Text>
              ) : null}
              <HStack gap={3} wrap="wrap">
                <Button
                  onClick={reloadStudio}
                  text={autoReload ? 'Reload now' : 'Reload'}
                  tone="primary"
                  icon={SyncIcon}
                  size="large"
                />
              </HStack>
            </VStack>
          </VStack>
        </div>
      </HStack>
    </StudioCard>
  )
}
