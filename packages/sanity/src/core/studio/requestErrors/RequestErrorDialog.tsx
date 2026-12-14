/* eslint-disable i18next/no-literal-string */
import {LaunchIcon} from '@sanity/icons/Launch'
import {Text, VStack, Flex, Box, Icon, Link} from '@sanity/ui'
import {type ReactNode, startTransition, useCallback, useEffect, useState} from 'react'

import {Dialog} from '../../../ui-components/dialog/Dialog'
import {toneProps} from '../../../ui-components/tones/tones'
import {classifyStall, type StallKind} from '../../network/classifyStall'
import {getMeasuredApiProtocol} from '../../network/isUsingLegacyHttp'
import {snapshot} from '../../network/listenerLedger'
import {getTrackedStudioTabScope} from '../../network/studioTabs'
import {reloadStudio} from '../reloadStudio'
import {type RequestErrorClaim} from './types'

/**
 * Things a user can check themselves when the studio can't reach the
 * Sanity API. Ordered most-likely-first.
 */
const NETWORK_TROUBLESHOOTING: {key: string; content: ReactNode}[] = [
  {key: 'online', content: 'Check that your device is online.'},
  {
    key: 'blockers',
    content: 'Disable VPNs, ad blockers, or browser extensions that may block requests.',
  },
  {
    key: 'status',
    content: (
      <>
        Check{' '}
        <Link
          href="https://status.sanity.io"
          style={{color: 'var(--card-link-fg-color)'}}
          openInNewTab
          underlined={false}
        >
          status.sanity.io
        </Link>{' '}
        for ongoing incidents.
      </>
    ),
  },
  {key: 'tabs', content: 'Try closing other Studio tabs.'},
]

const SUGGEST_CLOSING_TABS: Record<StallKind, boolean> = {
  'unmeasured': true,
  'not-listener-limit': false,
  'this-tab-over-limit': true,
  'this-tab-heavy': true,
  'too-many-tabs': true,
}

async function shouldSuggestClosingTabs(): Promise<boolean> {
  const scope = getTrackedStudioTabScope()
  if (scope === undefined) return true
  const ledgerSnapshot = await snapshot(scope)
  const stallKind = classifyStall({
    snapshot: ledgerSnapshot,
    protocol: getMeasuredApiProtocol(scope),
  })
  return SUGGEST_CLOSING_TABS[stallKind]
}

function NetworkTroubleshooting() {
  const [isTabsTipVisible, setIsTabsTipVisible] = useState(true)

  useEffect(() => {
    let isCancelled = false
    void shouldSuggestClosingTabs().then((shouldSuggest) => {
      if (isCancelled) return
      setIsTabsTipVisible(shouldSuggest)
    })
    return () => {
      isCancelled = true
    }
  }, [])

  const tips = NETWORK_TROUBLESHOOTING.filter((tip) =>
    tip.key === 'tabs' ? isTabsTipVisible : true,
  )

  return (
    <Box border radius={2} padding={3} {...toneProps('transparent')}>
      <VStack gap={3}>
        <Text size={1} weight="medium" as="div" trim={true}>
          Troubleshooting
        </Text>
        <VStack as="ul" gap={3} style={{margin: 0, paddingLeft: '1.25em'}}>
          {tips.map((tip) => (
            <Box as="li" key={tip.key}>
              <Text size={1} muted as="div" trim={true}>
                {tip.content}
              </Text>
            </Box>
          ))}
        </VStack>
      </VStack>
    </Box>
  )
}

/**
 * Ticks down from `claim.retryAfterSeconds` to 0, once per second.
 * Resets whenever a new claim object arrives — a retried request that
 * gets rate-limited again produces a fresh claim, and the countdown must
 * restart from the new Retry-After rather than staying at 0 with an
 * enabled button.
 *
 * @internal
 */
export function useRetryCountdown(claim: {retryAfterSeconds?: number}): number {
  const [secondsLeft, setSecondsLeft] = useState(claim.retryAfterSeconds ?? 0)

  useEffect(() => {
    const initial = claim.retryAfterSeconds ?? 0
    // Reset the countdown when a new claim arrives (a re-rate-limited retry
    // produces a fresh claim with a new Retry-After). Intentional derived-state
    // sync driven by the external claim, not a render cascade — deferred via
    // startTransition so React can schedule the resulting re-render lazily.
    startTransition(() => setSecondsLeft(initial))
    if (initial <= 0) return undefined
    const id = setInterval(() => {
      setSecondsLeft((current) => {
        const next = Math.max(0, current - 1)
        if (next === 0) clearInterval(id)
        return next
      })
    }, 1000)
    return () => clearInterval(id)
  }, [claim])

  return secondsLeft
}

type GenericClaim = Exclude<RequestErrorClaim, {type: 'unauthorized' | 'rateLimited'}>

const HEADINGS: Record<GenericClaim['type'], string> = {
  networkError: 'Network error',
  serverError: 'Server error',
  listenerError: 'Connection error',
}

function errorMessage(claim: GenericClaim): string {
  switch (claim.type) {
    case 'serverError':
      return claim.retryable
        ? "The server ran into an issue and couldn't complete the request. You can try again, or reload the Studio."
        : "The server ran into an issue and couldn't complete the request. Your last change may not have been saved. Reload the Studio to see the current state."
    case 'listenerError':
      return claim.retryable
        ? 'The Studio lost its live connection to Sanity. You can try again, or reload the Studio.'
        : "The Studio lost its live connection to Sanity and couldn't restore it. Content won't update live, and documents are read-only, until you reload the Studio."
    case 'networkError':
    default:
      return claim.retryable
        ? "Couldn't reach the Sanity servers. Check your network connection and try again."
        : "Couldn't reach the Sanity servers. Your last change may not have been sent. Check your network connection and reload the Studio to see the current state."
  }
}

/**
 * Studio dialog for claimed request errors (network / 5xx / 429 / a
 * listener that failed irrecoverably).
 *
 * Button policy is driven by the caller's `retryable` assertion — the
 * call site knows whether re-running its request is safe; the studio
 * doesn't guess:
 *  - `retryable: true` → "Try again" re-runs the parked request(s),
 *    plus "Reload Studio" as an escape hatch.
 *  - `retryable: false` → only "Reload Studio", with conservative copy
 *    warning that the last change may not have been applied.
 *  - 429 additionally gates "Try again" behind a live Retry-After
 *    countdown.
 *
 * @internal
 */
export function RequestErrorDialog(props: {
  claim: Exclude<RequestErrorClaim, {type: 'unauthorized'}>
  onRetry: () => void
}) {
  const {claim, onRetry} = props

  if (claim.type === 'rateLimited') {
    return <RateLimitedDialog claim={claim} onRetry={onRetry} />
  }

  const heading = HEADINGS[claim.type]
  const message = errorMessage(claim)

  return (
    <Dialog
      id="request-error-dialog"
      header={heading}
      width={1}
      footer={
        claim.retryable
          ? {
              cancelButton: {
                text: 'Reload Studio',
                onClick: reloadStudio,
                tone: 'default',
              },
              confirmButton: {
                text: 'Try again',
                onClick: onRetry,
                tone: 'default',
              },
            }
          : {
              confirmButton: {
                text: 'Reload Studio',
                onClick: reloadStudio,
                tone: 'default',
              },
            }
      }
    >
      <VStack gap={4}>
        <Text as="div" trim={true}>
          {message}
        </Text>
        {claim.type === 'networkError' ? <NetworkTroubleshooting /> : null}
        {claim.type === 'serverError' || claim.type === 'listenerError' ? (
          <Text size={1} as="div" trim={true}>
            <Link
              href="https://status.sanity.io"
              style={{color: 'var(--card-link-fg-color)'}}
              openInNewTab
              underlined={false}
            >
              <Flex as="span" alignItems="center" gap={2}>
                <span>Check Sanity Status</span>
                <Icon size={1} icon={LaunchIcon} style={{margin: '-0.375rem'}} />
              </Flex>
            </Link>
          </Text>
        ) : null}
      </VStack>
    </Dialog>
  )
}

function RateLimitedDialog(props: {
  claim: Extract<RequestErrorClaim, {type: 'rateLimited'}>
  onRetry: () => void
}) {
  const {claim, onRetry} = props
  const secondsLeft = useRetryCountdown(claim)

  // Disable the button while a retry is in flight. The dialog stays
  // mounted until the retried request settles (success clears the claim;
  // another 429 produces a new claim object), so "new claim object" is
  // the signal that the in-flight retry concluded.
  const [retrying, setRetrying] = useState(false)
  useEffect(() => {
    // A new claim object means the in-flight retry concluded — clear the
    // disabled state. Intentional sync to the external claim, not a cascade —
    // deferred via startTransition so React can schedule the re-render lazily.
    startTransition(() => setRetrying(false))
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- pre-existing violation, to be fixed in a follow-up
  }, [claim])
  const handleRetry = useCallback(() => {
    setRetrying(true)
    onRetry()
  }, [onRetry])

  if (!claim.retryable) {
    return (
      <Dialog
        id="request-error-dialog"
        header="Too many requests"
        width={1}
        footer={{
          confirmButton: {
            text: 'Reload Studio',
            onClick: reloadStudio,
            tone: 'default',
          },
        }}
      >
        <VStack gap={4}>
          <Text as="div" trim={true}>
            Too many requests at once. Reload the Studio to try again.
          </Text>
        </VStack>
      </Dialog>
    )
  }

  return (
    <Dialog
      id="request-error-dialog"
      header="Too many requests"
      width={1}
      footer={{
        confirmButton: {
          text: retrying
            ? 'Retrying…'
            : secondsLeft > 0
              ? `Try again (${secondsLeft})`
              : 'Try again',
          onClick: handleRetry,
          disabled: secondsLeft > 0 || retrying,
          tone: 'default',
          // Use tabular numerals so per-digit width variance doesn't make
          // the button reflow as the countdown ticks. Inter (the Studio
          // font) ships tabular-nums OpenType variants.
          style: {fontVariantNumeric: 'tabular-nums'},
        },
      }}
    >
      <VStack gap={4}>
        <Text as="div" trim={true}>
          Too many requests at once. You can try again shortly.
        </Text>
      </VStack>
    </Dialog>
  )
}
