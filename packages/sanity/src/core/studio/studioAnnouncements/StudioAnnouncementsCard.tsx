import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {CloseIcon} from '@sanity/icons/Close'
import {useTelemetry} from '@sanity/telemetry/react'
import * as stylex from '@stylexjs/stylex'
import {useEffect} from 'react'

import {Button} from '../../../ui-components/button/Button'
import {Popover} from '../../../ui-components/popover/Popover'
import {StudioCard} from '../../astryx'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {SANITY_VERSION} from '../../version'
import {ProductAnnouncementCardSeen} from './__telemetry__/studioAnnouncements.telemetry'

const shimmer = stylex.keyframes({
  '0%': {backgroundPosition: '100%'},
  '100%': {backgroundPosition: '-100%'},
})

const cardHoverBg = semantic['--sanity-color-selectable-default-hovered-bg']
const cardNormalBg = semantic['--sanity-color-selectable-default-enabled-bg']

const styles = stylex.create({
  root: {
    cursor: 'pointer',
    position: 'relative',
  },
  card: {
    backgroundColor: {default: null, [stylex.when.ancestor(':hover')]: cardHoverBg},
    boxShadow: {
      default: null,
      [stylex.when.ancestor(':hover')]: 'inset 0 0 2px 1px var(--card-border-color)',
    },
    backgroundImage: {
      default: null,
      [stylex.when.ancestor(':hover')]:
        `linear-gradient(to right, ${cardHoverBg}, ${cardHoverBg}, ${cardNormalBg}, ${cardHoverBg}, ${cardHoverBg}, ${cardHoverBg})`,
    },
    backgroundPosition: {default: null, [stylex.when.ancestor(':hover')]: '100%'},
    backgroundSize: {default: null, [stylex.when.ancestor(':hover')]: '200% 100%'},
    backgroundAttachment: {default: null, [stylex.when.ancestor(':hover')]: 'fixed'},
    animationName: {default: null, [stylex.when.ancestor(':hover')]: shimmer},
    animationTimingFunction: {default: null, [stylex.when.ancestor(':hover')]: 'ease-in'},
    animationIterationCount: {default: null, [stylex.when.ancestor(':hover')]: 'infinite'},
    animationDuration: {default: null, [stylex.when.ancestor(':hover')]: '2000ms'},
  },
  buttonRoot: {
    borderRadius: primitives['--sanity-radius-2'],
    opacity: {default: 0, [stylex.when.ancestor(':hover')]: 1},
    position: 'absolute',
    right: 6,
    top: 2,
    transitionDuration: '0.2s',
    transitionProperty: 'opacity, box-shadow',
    zIndex: 1,
    boxShadow: {
      'default': null,
      ':hover': `0 0 0 1px ${semantic['--sanity-color-selectable-default-hovered-border']}`,
    },
  },
  preHeader: {
    marginRight: primitives['--sanity-space-6'],
  },
  muted: {color: 'var(--card-muted-fg-color)'},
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

  return (
    <Popover
      open={isOpen}
      shadow={3}
      portal
      style={{
        bottom: 12,
        left: 12,
        top: 'none',
      }}
      width={0}
      placement="bottom-start"
      content={
        <div data-ui="whats-new-root" {...stylex.props(stylex.defaultMarker(), styles.root)}>
          <StudioCard
            data-ui="whats-new-card"
            padding={3}
            radius={3}
            onClick={onCardClick}
            role="button"
            aria-label={t('announcement.floating-button.open-label')}
            xstyle={styles.card}
          >
            <VStack gap={3}>
              <div {...stylex.props(styles.preHeader)}>
                <Text as="h3" type="supporting" color="inherit" xstyle={styles.muted} hasCapsize>
                  {preHeader}
                </Text>
              </div>
              <Text type="supporting" weight="medium" as="div" color="inherit" hasCapsize>
                {title}
              </Text>
            </VStack>
          </StudioCard>
          <div {...stylex.props(styles.buttonRoot)}>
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
      }
    />
  )
}
