import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {CloseIcon} from '@sanity/icons/Close'
import {useTelemetry} from '@sanity/telemetry/react'
import * as stylex from '@stylexjs/stylex'
import {Fragment, useCallback, useEffect, useMemo, useRef} from 'react'

import {Button} from '../../../ui-components/button/Button'
import {Dialog} from '../../../ui-components/dialog/Dialog'
import {useDateTimeFormat, type UseDateTimeFormatOptions} from '../../hooks/useDateTimeFormat'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {SANITY_VERSION} from '../../version'
import {UpsellDescriptionSerializer} from '../upsell/upsellDescriptionSerializer/UpsellDescriptionSerializer'
import {
  ProductAnnouncementLinkClicked,
  ProductAnnouncementViewed,
} from './__telemetry__/studioAnnouncements.telemetry'
import {Divider} from './Divider'
import {type DialogMode, type StudioAnnouncementDocument} from './types'

const DATE_FORMAT_OPTIONS: UseDateTimeFormatOptions = {
  month: 'short',
  day: '2-digit',
}

const styles = stylex.create({
  root: {
    height: '100%',
    maxHeight: '75vh',
    overflow: 'auto',
  },
  header: {
    backgroundColor: 'var(--card-bg-color)',
    display: 'grid',
    gridTemplateColumns: '64px 1fr 64px',
    padding: primitives['--sanity-space-3'],
    position: 'sticky',
    top: 0,
    zIndex: 1,
  },
  date: {
    flexBasis: 'auto',
    flexGrow: 0,
    flexShrink: 0,
    paddingBlock: primitives['--sanity-space-2'],
    paddingLeft: primitives['--sanity-space-2'],
    paddingRight: 0,
  },
  dateInner: {paddingLeft: primitives['--sanity-space-2']},
  title: {
    flexBasis: '0%',
    flexGrow: 1,
    padding: primitives['--sanity-space-2'],
  },
  body: {padding: primitives['--sanity-space-4']},
  floatingButton: {
    position: 'absolute',
    right: 24,
    top: 12,
    zIndex: 2,
  },
})

interface AnnouncementProps {
  announcement: StudioAnnouncementDocument
  mode: DialogMode
  isFirst: boolean
  parentRef: React.RefObject<HTMLDivElement | null>
}

/**
 * Renders the unseen document in the dialog.
 * Has a sticky header with the date and title, and a body with the content.
 */
function Announcement({announcement, mode, isFirst, parentRef}: AnnouncementProps) {
  const telemetry = useTelemetry()
  const dateFormatter = useDateTimeFormat(DATE_FORMAT_OPTIONS)
  const logViewedItemRef = useRef<HTMLDivElement | null>(null)

  const formattedDate = useMemo(() => {
    if (!announcement.publishedDate) return ''
    return dateFormatter.format(new Date(announcement.publishedDate))
  }, [announcement.publishedDate, dateFormatter])

  const handleLinkClick = useCallback(
    ({url, linkTitle}: {url: string; linkTitle: string}) => {
      telemetry.log(ProductAnnouncementLinkClicked, {
        announcement_id: announcement._id,
        announcement_title: announcement.title,
        announcement_internal_name: announcement.name,
        source: 'studio',
        studio_version: SANITY_VERSION,
        origin: mode,
        link_url: url,
        link_title: linkTitle,
      })
    },
    [telemetry, announcement, mode],
  )
  const logViewed = useCallback(
    (scrolledIntoView: boolean) => {
      telemetry.log(ProductAnnouncementViewed, {
        announcement_id: announcement._id,
        announcement_title: announcement.title,
        announcement_internal_name: announcement.name,
        source: 'studio',
        studio_version: SANITY_VERSION,
        scrolled_into_view: scrolledIntoView,
        origin: mode,
      })
    },
    [announcement._id, announcement.title, mode, telemetry, announcement.name],
  )

  useEffect(() => {
    if (isFirst) {
      // If it's the first announcement we want to log that the user has seen it.
      // The rest will be logged when they scroll into view.
      logViewed(false)
      return
    }
    const item = logViewedItemRef.current
    const parent = parentRef.current

    if (!item || !parent) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          logViewed(true)
          // Disconnect the observer after it's been viewed
          observer.disconnect()
        }
      },
      {root: parent, threshold: 1, rootMargin: '0px 0px -100px 0px'},
    )

    observer.observe(item)

    // oxlint-disable-next-line consistent-return
    return () => {
      observer.disconnect()
    }
  }, [logViewed, parentRef, isFirst])

  return (
    <div>
      <div {...stylex.props(styles.header)}>
        <div {...stylex.props(styles.date)}>
          <div {...stylex.props(styles.dateInner)}>
            <Text type="supporting" color="secondary" as="div" hasCapsize>
              {formattedDate}
            </Text>
          </div>
        </div>
        <HStack justify="center" xstyle={styles.title} ref={logViewedItemRef}>
          <Text as="h2" type="supporting" weight="semibold" hasCapsize>
            {announcement.title}
          </Text>
        </HStack>
      </div>
      <div {...stylex.props(styles.body)}>
        <UpsellDescriptionSerializer
          blocks={announcement.body || []}
          onLinkClick={handleLinkClick}
        />
      </div>
    </div>
  )
}

interface StudioAnnouncementDialogProps {
  announcements: StudioAnnouncementDocument[]
  onClose: () => void
  mode: DialogMode
}

/**
 * Renders the studio announcement dialog displaying unseen announcements.
 * @internal
 * @hidden
 */
export function StudioAnnouncementsDialog({
  announcements = [],
  onClose,
  mode,
}: StudioAnnouncementDialogProps) {
  const dialogRef = useRef(null)
  const {t} = useTranslation()

  return (
    <Dialog
      id="in-app-communication-dialog"
      onClose={onClose}
      onClickOutside={onClose}
      width={1}
      bodyHeight="100%"
      padding={false}
      __unstable_hideCloseButton
      __unstable_autoFocus={false}
    >
      <div ref={dialogRef} {...stylex.props(styles.root)}>
        {announcements.map((announcement, index) => (
          <Fragment key={announcement._id}>
            <Announcement
              announcement={announcement}
              mode={mode}
              isFirst={index === 0}
              parentRef={dialogRef}
            />
            {/* Add a divider between each dialog if it's not the last one */}
            {index < announcements.length - 1 && <Divider parentRef={dialogRef} />}
          </Fragment>
        ))}
        <div {...stylex.props(styles.floatingButton)}>
          <Button
            aria-label={t('announcement.dialog.close-label')}
            icon={CloseIcon}
            mode="bleed"
            onClick={onClose}
            tooltipProps={{
              content: t('announcement.dialog.close'),
            }}
          />
        </div>
      </div>
    </Dialog>
  )
}
