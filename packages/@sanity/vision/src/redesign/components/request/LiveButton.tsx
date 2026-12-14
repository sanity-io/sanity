import {StopIcon} from '@sanity/icons/Stop'
import {SyncIcon} from '@sanity/icons/Sync'
import {
  Button,
  Text,
} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy'
import {useTranslation} from 'sanity/i18n'

import {visionLocaleNamespace} from '../../../i18n'
import * as styles from '../redesign.module.css'
import {StableLabel} from '../StableLabel'
import {VisionTooltip} from '../VisionTooltip'

export interface LiveButtonProps {
  /** The tab refetches automatically */
  active: boolean
  /** The tab's API version has sync tags, which automatic refetching follows */
  supported: boolean
  /** There is a request to fetch, as for the Fetch button */
  canFetch: boolean
  /** The Live Content API subscription is connected, so changes from now on refetch */
  connected: boolean
  onToggle: () => void
}

/**
 * Live fetch: fetches the last request again whenever the documents in its result change
 * (through the Live Content API's sync tags), until Stop live. Turning it on or off fetches nothing.
 * While on, `data-live-status` says whether the subscription has connected yet: the button reads
 * Stop live from the click on, and a change made before the connection refetches nothing
 */
export function LiveButton({active, supported, canFetch, connected, onToggle}: LiveButtonProps) {
  const {t} = useTranslation(visionLocaleNamespace)
  const live = active && supported
  const startLabel = t('vision.live.button')
  const stopLabel = t('vision.live.stop')
  let tooltip = t('vision.query.auto-refetch.unsupported')
  if (supported) tooltip = live ? t('vision.live.button.stop') : t('vision.live.button.start')
  const unavailable = !supported

  return (
    <VisionTooltip content={tooltip} placement="top">
      {/*
        A disabled button gets neither pointer events nor focus, so while the API version has no
        sync tags the button is only marked disabled: it keeps its tooltip, which says why
      */}
      <Button
        padding={2}
        aria-disabled={unavailable || undefined}
        className={styles.unavailableButton}
        data-live-status={live ? (connected ? 'connected' : 'connecting') : undefined}
        data-testid="vision-auto-refetch"
        // Like Fetch it needs something to fetch, but a running session can always be stopped
        disabled={!unavailable && !live && !canFetch}
        iconStart={live ? StopIcon : SyncIcon}
        // Idle matches the copy buttons. Stop stays a solid critical button.
        // oxlint-disable-next-line @sanity/i18n/no-attribute-string-literals -- button level, not user-facing copy
        level={live ? 'primary' : 'tertiary'}
        onClick={unavailable ? undefined : onToggle}
        tone={live ? 'critical' : 'neutral'}
      >
        <Text size={1} trim weight="medium">
          <StableLabel labels={[startLabel, stopLabel]} value={live ? stopLabel : startLabel} />
        </Text>
      </Button>
    </VisionTooltip>
  )
}
