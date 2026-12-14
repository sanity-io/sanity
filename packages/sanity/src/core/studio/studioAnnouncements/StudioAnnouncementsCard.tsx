import {primitives, semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import {CloseIcon} from '@sanity/icons/Close'
import {useTelemetry} from '@sanity/telemetry/react'
import * as stylex from '@stylexjs/stylex'
import {useEffect, useState} from 'react'

import {Box, Card, Layer, Text, VStack} from '../../../kit'
import {Button} from '../../../ui-components/button/Button'
import {useZIndex} from '../../components/zOffsets/useZIndex'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {SANITY_VERSION} from '../../version'
import {ProductAnnouncementCardSeen} from './__telemetry__/studioAnnouncements.telemetry'
import {announcementRootMarker} from './StudioAnnouncementsCard.stylex'

const slide = stylex.keyframes({
  '0%': {backgroundPosition: '100%'},
  '100%': {backgroundPosition: '-100%'},
})

const styles = stylex.create({
  // Pinned to the viewport's bottom-left corner, where v4's anchorless popover sat
  floating: {
    bottom: 12,
    left: 12,
    maxWidth: `min(${primitives['--sanity-container-0']}, calc(100vw - 24px))`,
    position: 'fixed',
  },
  root: {
    position: 'relative',
    cursor: 'pointer',
  },
  card: {
    '--card-bg-color': {
      default: null,
      [stylex.when.ancestor(':hover', announcementRootMarker)]:
        semantic['--sanity-color-selectable-default-hovered-bg'],
    },
    'boxShadow': {
      default: null,
      [stylex.when.ancestor(':hover', announcementRootMarker)]:
        'inset 0 0 2px 1px var(--card-skeleton-color-to)',
    },
    'backgroundImage': {
      default: null,
      [stylex.when.ancestor(':hover', announcementRootMarker)]: `linear-gradient(
        to right,
        var(--card-bg-color),
        var(--card-bg-color),
        ${semantic['--sanity-color-selectable-default-enabled-bg']},
        var(--card-bg-color),
        var(--card-bg-color),
        var(--card-bg-color)
      )`,
    },
    'backgroundPosition': {
      default: null,
      [stylex.when.ancestor(':hover', announcementRootMarker)]: '100%',
    },
    'backgroundSize': {
      default: null,
      [stylex.when.ancestor(':hover', announcementRootMarker)]: '200% 100%',
    },
    'backgroundAttachment': {
      default: null,
      [stylex.when.ancestor(':hover', announcementRootMarker)]: 'fixed',
    },
    'animationName': {
      default: null,
      [stylex.when.ancestor(':hover', announcementRootMarker)]: slide,
    },
    'animationTimingFunction': {
      default: null,
      [stylex.when.ancestor(':hover', announcementRootMarker)]: 'ease-in',
    },
    'animationIterationCount': {
      default: null,
      [stylex.when.ancestor(':hover', announcementRootMarker)]: 'infinite',
    },
    'animationDuration': {
      default: null,
      [stylex.when.ancestor(':hover', announcementRootMarker)]: '2000ms',
    },
  },
  buttonRoot: {
    zIndex: 1,
    position: 'absolute',
    top: 2,
    right: 6,
    opacity: {default: 0, [stylex.when.ancestor(':hover', announcementRootMarker)]: 1},
    transition: 'opacity 0.2s',
  },
  buttonRing: {
    display: 'inline-flex',
    borderRadius: primitives['--sanity-radius-3'],
    boxShadow: {
      'default': null,
      ':hover': `0 0 0 1px ${semantic['--sanity-color-selectable-default-hovered-border']}`,
    },
    transition: 'box-shadow 0.2s',
  },
})

interface StudioAnnouncementCardProps {
  title: string
  id: string
  name: string
  isOpen: boolean
  preHeader: string
  onCardClick: () => void
  onCardDismiss: () => void
}

/**
 * @internal
 * @hidden
 */
export function StudioAnnouncementsCard({
  title,
  id,
  isOpen,
  name,
  preHeader,
  onCardClick,
  onCardDismiss,
}: StudioAnnouncementCardProps) {
  const {t} = useTranslation()
  const telemetry = useTelemetry()

  useEffect(() => {
    if (isOpen) {
      telemetry.log(ProductAnnouncementCardSeen, {
        announcement_id: id,
        announcement_title: title,
        announcement_internal_name: name,
        source: 'studio',
        studio_version: SANITY_VERSION,
      })
    }
  }, [telemetry, id, title, isOpen, name])

  const zIndex = useZIndex()
  // As v4's popover did: nothing renders until the card first opens, then it stays mounted, hidden
  const [hasOpened, setHasOpened] = useState(isOpen)
  if (isOpen && !hasOpened) setHasOpened(true)
  if (!hasOpened) return null

  return (
    <Layer hidden={!isOpen} open={isOpen} xstyle={styles.floating} zOffset={zIndex.popover}>
      <Card radius={3} shadow={3} tone="default">
        <div data-ui="whats-new-root" {...stylex.props(styles.root, announcementRootMarker)}>
          <Card
            xstyle={styles.card}
            data-ui="whats-new-card"
            padding={3}
            radius={3}
            onClick={onCardClick}
            role="button"
            aria-label={t('announcement.floating-button.open-label')}
          >
            <VStack gap={3}>
              <Box marginRight={6}>
                <Text as={'h3'} size={1} muted trim={true}>
                  {preHeader}
                </Text>
              </Box>
              <Text size={1} weight="medium" as="div" trim={true}>
                {title}
              </Text>
            </VStack>
          </Card>
          <div {...stylex.props(styles.buttonRoot)}>
            <div {...stylex.props(styles.buttonRing)}>
              <Button
                id="close-floating-button"
                mode="bleed"
                onClick={onCardDismiss}
                icon={CloseIcon}
                tone="default"
                aria-label={t('announcement.floating-button.dismiss-label')}
                tooltipProps={{
                  content: t('announcement.floating-button.dismiss'),
                }}
              />
            </div>
          </div>
        </div>
      </Card>
    </Layer>
  )
}
