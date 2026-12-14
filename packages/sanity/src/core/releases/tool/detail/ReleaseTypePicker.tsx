import {HStack} from '@astryxdesign/core/HStack'
import {Spinner} from '@astryxdesign/core/Spinner'
import {TabList} from '@astryxdesign/core/TabList'
import {VStack} from '@astryxdesign/core/VStack'
import {type ReleaseType} from '@sanity/client'
import {PublishIcon} from '@sanity/icons/Publish'
import * as stylex from '@stylexjs/stylex'
import {isBefore} from 'date-fns/isBefore'
import {startOfMinute} from 'date-fns/startOfMinute'
import {dequal as isEqual} from 'dequal/lite'
import {useCallback, useMemo, useRef, useState} from 'react'

import {Button} from '../../../../ui-components/button/Button'
import {Popover} from '../../../../ui-components/popover/Popover'
import {Tab} from '../../../../ui-components/tab/Tab'
import {Tooltip} from '../../../../ui-components/tooltip/Tooltip'
import {StudioCard, useClickOutsideEvent, useStudioToast} from '../../../astryx'
import {MONTH_PICKER_VARIANT} from '../../../components/inputs/DateInputs/calendar/Calendar'
import {type CalendarLabels} from '../../../components/inputs/DateInputs/calendar/types'
import {DatePicker} from '../../../components/inputs/DateInputs/DatePicker'
import {TextWithTone} from '../../../components/textWithTone/TextWithTone'
import {getCalendarLabels} from '../../../form/inputs/DateInputs/utils'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {CONTENT_RELEASES_TIME_ZONE_SCOPE} from '../../../studio/constants'
import {useWorkspace} from '../../../studio/workspace'
import {ReleaseAvatar} from '../../components/ReleaseAvatar'
import {useReleaseTime} from '../../hooks/useReleaseTime'
import {releasesLocaleNamespace} from '../../i18n'
import {useReleaseOperations} from '../../store/useReleaseOperations'
import {getIsScheduledDateInPast} from '../../util/getIsScheduledDateInPast'
import {getReleaseTone} from '../../util/getReleaseTone'
import {
  getPublishDateFromRelease,
  isReleaseScheduledOrScheduling,
  type NotArchivedRelease,
} from '../../util/util'
import {ReleaseTime} from '../components/ReleaseTime'
import {ReleaseDateInput} from './ReleaseDateInput'

const layout = stylex.create({
  flexBasis0FlexGrow1: {flexBasis: '0%', flexGrow: 1},
  margin4: {margin: 4},
  // The Schedule value reads as plain text (matching the other property values), but stays
  // clickable to open the picker: a flush, chrome-free button that only underlines on hover. No
  // pill, and its text sits on the same left edge as every other value.
  scheduleTrigger: {
    appearance: 'none',
    backgroundColor: 'transparent',
    backgroundImage: 'none',
    borderWidth: 0,
    color: 'inherit',
    cursor: 'pointer',
    display: 'block',
    font: 'inherit',
    margin: 0,
    minWidth: 0,
    padding: 0,
    textAlign: 'left',
    textDecoration: {'default': null, ':hover': 'underline'},
    width: '100%',
  },
  updating: {opacity: 0.5},
})

// Each tab reports its own click, so the list's change callback has nothing to add
const NOOP = () => {}

const RELEASE_TYPE_TAB_IDS: Record<ReleaseType, string> = {
  asap: 'release-timing-asap-tab',
  scheduled: 'release-timing-at-time-tab',
  undecided: 'release-timing-undecided-tab',
}

export function ReleaseTypePicker(props: {release: NotArchivedRelease}): React.JSX.Element {
  const {release} = props
  const variantsEnabled = Boolean(useWorkspace().beta?.variants?.enabled)
  const popoverRef = useRef<HTMLDivElement | null>(null)
  const buttonRef = useRef<HTMLButtonElement | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const datePickerRef = useRef<HTMLDivElement | null>(null)

  const {t: tRelease} = useTranslation(releasesLocaleNamespace)
  const {t} = useTranslation()
  const {updateRelease} = useReleaseOperations()
  const toast = useStudioToast()
  const getReleaseTime = useReleaseTime()

  const [open, setOpen] = useState(false)
  const [releaseType, setReleaseType] = useState<ReleaseType>(release.metadata.releaseType)
  const publishDate = useMemo(() => getPublishDateFromRelease(release), [release])
  const [isUpdating, setIsUpdating] = useState(false)
  const [isIntendedScheduleDateInPast, setIsIntendedScheduleDateInPast] = useState(
    () => publishDate && isBefore(new Date(publishDate), new Date()),
  )

  const [intendedPublishAt, setIntendedPublishAt] = useState<Date | undefined>(
    publishDate ? new Date(publishDate) : undefined,
  )
  const updatedDate = intendedPublishAt?.toISOString()

  const calendarLabels: CalendarLabels = useMemo(() => getCalendarLabels(t), [t])

  const close = useCallback(() => {
    // a bit of a hack to make sure the timezone dialog is not immediately closed on out
    // the dialog itself is in the Calendar component who is basically unrealted to this one
    const dialog = document.querySelector('#time-zone')

    if (open && !dialog) {
      const newRelease = {
        ...release,
        metadata: {
          ...release.metadata,
          releaseType,
          ...(typeof updatedDate === 'undefined' || releaseType !== 'scheduled'
            ? {}
            : {
                intendedPublishAt: updatedDate,
              }),
        },
      }

      if (!isEqual(newRelease, release)) {
        /**
         * If in past, the reset type and intendedPublish to the actual release values
         * and discard the changes made
         */
        if (getIsScheduledDateInPast(newRelease)) {
          setReleaseType(release.metadata.releaseType)
          setIntendedPublishAt(
            release.metadata.intendedPublishAt
              ? new Date(release.metadata.intendedPublishAt)
              : undefined,
          )

          toast.push({
            closable: true,
            status: 'warning',
            title: t('release.schedule-dialog.publish-date-in-past-warning'),
          })
        } else {
          setIsUpdating(true)
          void updateRelease(newRelease).finally(() => {
            setIsUpdating(false)
          })
        }
      }

      setOpen(false)
    }
  }, [open, release, updatedDate, releaseType, toast, t, updateRelease])

  useClickOutsideEvent(close, () => [
    popoverRef.current,
    buttonRef.current,
    inputRef.current,
    datePickerRef.current,
  ])

  // oxlint-disable-next-line react/purity -- intentionally compares against the current time on every render
  const isPublishDateInPast = !!publishDate && isBefore(new Date(publishDate), new Date())
  const isReleaseScheduled = isReleaseScheduledOrScheduling(release)

  const publishDateLabel = useMemo(() => {
    if (release.state === 'published') {
      if (isPublishDateInPast && publishDate)
        return tRelease('dashboard.details.published-on', {
          date: getReleaseTime(release),
        })

      return tRelease('dashboard.details.published-asap')
    }

    return <ReleaseTime release={release} />
  }, [getReleaseTime, isPublishDateInPast, publishDate, release, tRelease])

  // A compact, single-line label for the properties-panel value: no seconds, and no
  // "Estimated ·"/"Scheduled ·" prefix (the row's leading glyph + label already convey the type).
  const compactLabel = useMemo(() => {
    if (release.state === 'published') {
      return isPublishDateInPast && publishDate
        ? tRelease('dashboard.details.published-on', {
            date: getReleaseTime(release, {compact: true}),
          })
        : tRelease('dashboard.details.published-asap')
    }
    if (release.metadata.releaseType === 'asap') return t('release.type.asap')
    if (release.metadata.releaseType === 'undecided') return t('release.type.undecided')
    return getReleaseTime(release, {compact: true}) ?? t('release.type.scheduled')
  }, [getReleaseTime, isPublishDateInPast, publishDate, release, t, tRelease])

  const handleButtonReleaseTypeChange = useCallback(
    (pickedReleaseType: ReleaseType) => {
      setReleaseType(pickedReleaseType)
      const nextPublishAt =
        pickedReleaseType === 'scheduled'
          ? (publishDate ?? startOfMinute(new Date()))
          : (publishDate ?? undefined)
      setIntendedPublishAt(nextPublishAt)
      setIsIntendedScheduleDateInPast(true)
    },
    [publishDate],
  )

  const handlePublishAtCalendarChange = useCallback((date: Date | null) => {
    if (!date) return

    const cleanDate = startOfMinute(new Date(date))
    setIsIntendedScheduleDateInPast(isBefore(cleanDate, new Date()))
    setIntendedPublishAt(cleanDate)
  }, [])

  const handleOnPickerClick = () => {
    if (open) close()
    else setOpen(true)
  }

  const tone = release.state === 'published' ? 'positive' : getReleaseTone(release)

  const releaseTypeIcon = useMemo(() => {
    if (isUpdating) return <Spinner data-testid="updating-release-spinner" size="sm" />
    if (release.state === 'published') return <PublishIcon />

    return <ReleaseAvatar release={release} padding={0} />
  }, [isUpdating, release])

  const productionLabelContent = useMemo(
    () => (
      <HStack align="center" gap={2} xstyle={layout.flexBasis0FlexGrow1}>
        {releaseTypeIcon}
        <span data-testid="release-type-label">{publishDateLabel}</span>
      </HStack>
    ),
    [publishDateLabel, releaseTypeIcon],
  )

  const popoverContent = (
    <VStack gap={1}>
      <TabList role="tablist" value={RELEASE_TYPE_TAB_IDS[releaseType]} onChange={NOOP}>
        <Tab
          aria-controls="release-timing-asap"
          id="release-timing-asap-tab"
          onClick={() => handleButtonReleaseTypeChange('asap')}
          label={t('release.type.asap')}
          selected={releaseType === 'asap'}
        />
        <Tab
          aria-controls="release-timing-at-time"
          id="release-timing-at-time-tab"
          onClick={() => handleButtonReleaseTypeChange('scheduled')}
          selected={releaseType === 'scheduled'}
          label={t('release.type.scheduled')}
        />
        <Tab
          aria-controls="release-timing-undecided"
          id="release-timing-undecided-tab"
          onClick={() => handleButtonReleaseTypeChange('undecided')}
          selected={releaseType === 'undecided'}
          label={t('release.type.undecided')}
        />
      </TabList>
      {releaseType === 'scheduled' && (
        <>
          {isIntendedScheduleDateInPast && (
            <StudioCard padding={2} radius={2} shadow={1} tone="critical" xstyle={layout.margin4}>
              <TextWithTone tone="critical" size={1}>
                {t('release.schedule-dialog.publish-date-in-past-warning')}
              </TextWithTone>
            </StudioCard>
          )}
          <ReleaseDateInput
            setIsIntendedScheduleDateInPast={setIsIntendedScheduleDateInPast}
            setIntendedPublishAt={setIntendedPublishAt}
            intendedPublishAt={intendedPublishAt}
          />
          <DatePicker
            ref={datePickerRef}
            monthPickerVariant={MONTH_PICKER_VARIANT.carousel}
            calendarLabels={calendarLabels}
            selectTime
            padding={0}
            value={intendedPublishAt}
            onChange={handlePublishAtCalendarChange}
            isPastDisabled
            showTimeZone
            timeZoneScope={CONTENT_RELEASES_TIME_ZONE_SCOPE}
          />
        </>
      )}
    </VStack>
  )

  if (!variantsEnabled) {
    return (
      <Popover
        content={popoverContent}
        open={open}
        padding={1}
        placement="bottom-start"
        ref={popoverRef}
      >
        {release.state === 'published' ? (
          <StudioCard
            padding={2}
            tone="default"
            data-testid="published-release-type-label"
            style={{borderRadius: '999px'}}
          >
            {productionLabelContent}
          </StudioCard>
        ) : (
          <Button
            disabled={isReleaseScheduled}
            mode="bleed"
            onClick={handleOnPickerClick}
            ref={buttonRef}
            tooltipProps={{
              placement: 'bottom',
              content: isReleaseScheduled && tRelease('type-picker.tooltip.scheduled'),
            }}
            selected={open}
            tone={tone}
            style={{borderRadius: '999px'}}
            data-testid="release-type-picker"
          >
            {productionLabelContent}
          </Button>
        )}
      </Popover>
    )
  }

  const valueText = (
    <div title={compactLabel} {...stylex.props(isUpdating && layout.updating)}>
      <TextWithTone
        data-testid="release-type-label"
        size={1}
        weight="medium"
        truncate={1}
        tone={tone === 'default' || tone === 'primary' ? 'neutral' : tone}
      >
        {compactLabel}
      </TextWithTone>
    </div>
  )

  return (
    <Popover
      content={popoverContent}
      open={open}
      padding={1}
      placement="bottom-start"
      ref={popoverRef}
    >
      {/* The tone-scoped Card (transparent bg) colours the value text; no filled pill. When the
          schedule is editable it's a flush, chrome-free clickable trigger; when locked/published
          it's static text. Either way it reads as plain text aligned with the other values. */}
      {release.state === 'published' || isReleaseScheduled ? (
        // When the schedule is locked because the release is scheduled, keep the same explanation the
        // production disabled control shows. Disabled for published releases (no scheduled tooltip).
        <Tooltip content={tRelease('type-picker.tooltip.scheduled')} disabled={!isReleaseScheduled}>
          <StudioCard
            padding={0}
            tone={tone}
            style={{background: 'transparent'}}
            data-testid={
              release.state === 'published' ? 'published-release-type-label' : 'release-type-picker'
            }
          >
            {valueText}
          </StudioCard>
        </Tooltip>
      ) : (
        <StudioCard padding={0} tone={tone} style={{background: 'transparent'}}>
          <button
            {...stylex.props(layout.scheduleTrigger)}
            ref={buttonRef}
            onClick={handleOnPickerClick}
            data-testid="release-type-picker"
            type="button"
          >
            {valueText}
          </button>
        </StudioCard>
      )}
    </Popover>
  )
}
