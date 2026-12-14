import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {type ReleaseDocument} from '@sanity/client'
import {CloseIcon} from '@sanity/icons/Close'
import * as stylex from '@stylexjs/stylex'
import {clsx} from 'clsx'
import {AnimatePresence, motion} from 'motion/react'
import {type ComponentProps, useEffect} from 'react'
import TrapFocus from 'react-focus-lock'

import {Button} from '../../../../ui-components/button/Button'
import {Layer, StudioCard, useLayer} from '../../../astryx'
import {LoadingBlock} from '../../../components/loadingBlock/LoadingBlock'
import {Resizable} from '../../../components/resizer/Resizable'
import {TextWithTone} from '../../../components/textWithTone/TextWithTone'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {releasesLocaleNamespace} from '../../i18n'
import {type ReleaseEvents} from './events/useReleaseEvents'
import {ReleaseActivityList} from './ReleaseActivityList'

const layout = stylex.create({
  padding8: {padding: 8},
  panel: {flex: 'none'},
  fillHeight: {
    '--card-border-color': 'transparent',
    'display': 'flex',
    'flexDirection': 'column',
    'height': '100%',
  },
  drawer: {
    bottom: 0,
    display: 'flex',
    flexDirection: 'column',
    position: 'absolute',
    right: 0,
    top: 0,
    zIndex: 200,
  },
})

interface ReleaseDashboardActivityPanelProps {
  events: ReleaseEvents
  release: ReleaseDocument
  show: boolean
  /**
   * When true, the panel floats over the content as a right-anchored overlay (dismissed via the
   * header close button or Escape) instead of pushing the layout aside. Activity is transient
   * reference, not a co-editing surface, so it should not reflow the rail and table beneath it.
   */
  overlay?: boolean
  onClose?: () => void
}
const MotionVStack = motion.create(VStack)
const MotionCard = motion.create(StudioCard)

function FillHeight(props: ComponentProps<'div'>) {
  const {className, ...rest} = props
  return <div {...rest} className={clsx(stylex.props(layout.fillHeight).className, className)} />
}
// In overlay mode the panel is not part of the layout, so Escape is the keyboard escape hatch (in
// addition to the header close button and the Activity toggle). It sits in its own Layer so it only
// claims Escape when it is the top layer — when a dialog or popover (e.g. EditReleaseDialog or a
// bulk-action dialog) is open above the overlay, Escape dismisses only that topmost surface, not
// both at once. Mirrors the useLayer/isTopLayer guard used by CommentsInspector.
function OverlayEscapeHandler({onClose}: {onClose?: () => void}) {
  const {isTopLayer} = useLayer()
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isTopLayer) onClose?.()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isTopLayer, onClose])
  return null
}

export function ReleaseDashboardActivityPanel({
  events,
  release,
  show,
  overlay = false,
  onClose,
}: ReleaseDashboardActivityPanelProps) {
  const {t} = useTranslation(releasesLocaleNamespace)
  const {t: tCore} = useTranslation()

  const content = (
    <MotionVStack height="100%" xstyle={layout.panel}>
      <HStack align="center" justify="between" gap={2} padding={5}>
        <Text as="div" hasCapsize type="supporting" weight="medium">
          {t('activity.panel.title')}
        </Text>
        {overlay && onClose && (
          <Button
            icon={CloseIcon}
            mode="bleed"
            onClick={onClose}
            tooltipProps={{content: t('activity.panel.close')}}
          />
        )}
      </HStack>
      {events.error && !events.events.length && (
        <StudioCard padding={3} tone="caution">
          <div {...stylex.props(layout.padding8)}>
            <TextWithTone tone="caution" size={0}>
              {t('activity.panel.error')}
            </TextWithTone>
          </div>
        </StudioCard>
      )}
      {events.loading && !events.events.length && (
        <LoadingBlock title={t('activity.panel.loading')} />
      )}
      <ReleaseActivityList
        releaseTitle={release.metadata.title || tCore('release.placeholder-untitled-release')}
        releaseId={release._id}
        events={events.events}
        hasMore={events.hasMore}
        loadMore={events.loadMore}
        isLoading={events.loading}
      />
    </MotionVStack>
  )

  if (overlay) {
    // Floats over the content (position:absolute against the relatively-positioned parent in
    // ReleaseDetail), sliding in from the right; the rail and table beneath it do not move. A light
    // scrim recedes everything behind the drawer (the rail, the properties block) so partial
    // coverage reads as "behind the drawer" rather than clipped, and clicking it dismisses.
    return (
      <>
        {/* An empty Layer purely to participate in the layer stack, so the Escape handler can tell
            when a dialog/popover is open above the overlay. Kept outside AnimatePresence (it is not
            animated) and as a sibling of the scrim/drawer so their absolute positioning is untouched. */}
        {show && (
          <Layer>
            <OverlayEscapeHandler onClose={onClose} />
          </Layer>
        )}
        {/* The scrim and drawer are direct, keyed children of AnimatePresence — not wrapped in a
            fragment — so their exit animations actually run on close (AnimatePresence only tracks
            direct keyed motion children). */}
        <AnimatePresence>
          {show && (
            <motion.div
              key="activity-overlay-scrim"
              onClick={onClose}
              initial={{opacity: 0}}
              animate={{opacity: 1}}
              exit={{opacity: 0}}
              transition={{duration: 0.2}}
              style={{
                position: 'absolute',
                inset: 0,
                zIndex: 199,
                background: 'rgba(0, 0, 0, 0.45)',
              }}
            />
          )}
          {show && (
            <MotionCard
              key="activity-overlay-drawer"
              // Modal drawer: announce it as a modal dialog to assistive tech (aria-modal), and trap
              // focus inside it (TrapFocus below) so keyboard users can't Tab to the covered rail/
              // table behind the scrim, with focus restored to the trigger on close.
              role="dialog"
              aria-modal
              aria-label={t('activity.panel.title')}
              borderLeft
              shadow={4}
              initial={{x: '100%'}}
              animate={{x: 0}}
              exit={{x: '100%'}}
              transition={{type: 'spring', bounce: 0, duration: 0.2}}
              xstyle={layout.drawer}
            >
              {/* preventScroll on both the open (focusOptions) and close (returnFocus) focus moves:
                  the drawer mounts translated off-screen (translateX(100%)) and then slides in, so a
                  default focus() would scroll the off-screen target into view and jerk the whole
                  layout left→right before the animation settles. preventScroll keeps the focus move
                  (a11y) without the scroll (the flash). */}
              <TrapFocus
                returnFocus={{preventScroll: true}}
                autoFocus
                // react-focus-lock's own docs use focusOptions={{preventScroll: true}} as the
                // canonical pattern for this exact case; no non-deprecated alternative exists.
                // oxlint-disable-next-line no-deprecated -- see comment above
                focusOptions={{preventScroll: true}}
              >
                <Resizable
                  as={FillHeight}
                  minWidth={320}
                  maxWidth={800}
                  initialWidth={360}
                  resizerPosition="left"
                  style={{display: 'flex', flexDirection: 'column', flex: 'none', height: '100%'}}
                >
                  {content}
                </Resizable>
              </TrapFocus>
            </MotionCard>
          )}
        </AnimatePresence>
      </>
    )
  }

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          animate={{width: 'auto', opacity: 1}}
          initial={{width: 0, opacity: 0}}
          exit={{width: 0, opacity: 0}}
          transition={{type: 'spring', bounce: 0, duration: 0.2}}
        >
          <Resizable
            as={FillHeight}
            minWidth={320}
            maxWidth={800}
            initialWidth={320}
            resizerPosition="left"
            style={{display: 'flex', flexDirection: 'column', flex: 'none', maxHeight: '100%'}}
          >
            {content}
          </Resizable>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
