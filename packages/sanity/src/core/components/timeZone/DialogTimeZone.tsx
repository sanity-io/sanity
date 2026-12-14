import {HStack} from '@astryxdesign/core/HStack'
import {Link} from '@astryxdesign/core/Link'
import {Text} from '@astryxdesign/core/Text'
import {
  type BaseTypeaheadHandle,
  type SearchableItem,
  type SearchSource,
  Typeahead,
} from '@astryxdesign/core/Typeahead'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {SearchIcon} from '@sanity/icons/Search'
import {SelectIcon} from '@sanity/icons/Select'
import * as stylex from '@stylexjs/stylex'
import {useCallback, useMemo, useRef, useState} from 'react'

import {Button} from '../../../ui-components/button/Button'
import {Dialog} from '../../../ui-components/dialog/Dialog'
import {type TimeZoneScope, type TimeZoneScopeType, useTimeZone} from '../../hooks/useTimeZone'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {type NormalizedTimeZone} from '../../studio/timezones/types'

export interface DialogTimeZoneProps {
  onClose?: () => void
  timeZoneScope: TimeZoneScope
}

const styles = stylex.create({
  content: {
    padding: primitives['--sanity-space-4'],
  },
  grow: {
    flexBasis: '0%',
    flexGrow: 1,
    minWidth: 0,
  },
  option: {
    display: 'block',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    width: '100%',
  },
  city: {
    color: 'var(--card-fg-color)',
    fontWeight: 500,
    marginLeft: '1em',
  },
  offset: {
    color: 'var(--card-muted-fg-color)',
    fontWeight: 500,
  },
  alternativeName: {
    color: 'var(--card-muted-fg-color)',
    float: 'right',
  },
  link: {
    cursor: 'pointer',
  },
})

type TimeZoneItem = SearchableItem<NormalizedTimeZone>

function toItem(timeZone: NormalizedTimeZone): TimeZoneItem {
  return {
    id: timeZone.value,
    label: `${timeZone.alternativeName} (${timeZone.namePretty})`,
    auxiliaryData: timeZone,
  }
}

const DialogTimeZone = (props: DialogTimeZoneProps) => {
  const {onClose, timeZoneScope} = props
  const {setTimeZone, allTimeZones, timeZone, getLocalTimeZone, getTimeZone} =
    useTimeZone(timeZoneScope)
  const [selectedTz, setSelectedTz] = useState<NormalizedTimeZone | undefined>(timeZone)
  const [showAllOptions, setShowAllOptions] = useState(false)
  const {t} = useTranslation('studio')

  const timeZoneScopeTypeToLabel = useMemo(
    (): Record<TimeZoneScopeType, ReturnType<typeof t>> => ({
      scheduledPublishing: t('time-zone.dialog-info.scheduled-publishing'),
      contentReleases: t('time-zone.dialog-info.content-releases'),
      input: t('time-zone.dialog-info.input'),
    }),
    [t],
  )

  const handleRef = useRef<BaseTypeaheadHandle | null>(null)

  const searchSource = useMemo<SearchSource<TimeZoneItem>>(
    () => ({
      bootstrap: () => allTimeZones.map(toItem),
      search: (query) =>
        allTimeZones
          .filter((option) => {
            if (query === '') return true
            const searchText = `${option.city} (GMT${option.offset}) ${option.alternativeName}`
            return searchText.toLowerCase().includes(query.toLowerCase())
          })
          .map(toItem),
    }),
    [allTimeZones],
  )

  const handleTimeZoneChange = useCallback(
    (item: TimeZoneItem | null) => {
      setSelectedTz(item ? getTimeZone(item.id) : undefined)
    },
    [getTimeZone],
  )

  const handleOpenButtonClick = useCallback(() => handleRef.current?.open(), [])

  const handleTimeZoneSelectLocal = useCallback(
    () => setSelectedTz(getLocalTimeZone()),
    [getLocalTimeZone],
  )

  const handleTimeZoneUpdate = useCallback(() => {
    if (selectedTz) {
      setTimeZone(selectedTz)
    }
    onClose?.()
  }, [onClose, selectedTz, setTimeZone])

  const isDirty = selectedTz?.name !== timeZone.name
  const isLocalTzSelected = useMemo(() => {
    return selectedTz?.name === getLocalTimeZone().name
  }, [getLocalTimeZone, selectedTz?.name])

  const selectedItem = useMemo(() => (selectedTz ? toItem(selectedTz) : null), [selectedTz])

  const renderOption = useCallback((item: TimeZoneItem) => {
    const option = item.auxiliaryData
    if (!option) return null
    return (
      <span {...stylex.props(styles.option)}>
        <span {...stylex.props(styles.city)}>{option.city}</span>
        <span {...stylex.props(styles.offset)}>
          {' '}
          ({'GMT'}
          {option.offset})
        </span>

        <span {...stylex.props(styles.alternativeName)}>{option.alternativeName}</span>
      </span>
    )
  }, [])

  return (
    <Dialog
      footer={{
        confirmButton: {
          text: 'Update time zone',
          disabled: !isDirty || !selectedTz,
          onClick: handleTimeZoneUpdate,
          tone: 'primary',
        },
      }}
      header="Select time zone"
      id="time-zone"
      onClose={onClose}
      width={1}
    >
      <VStack gap={8} xstyle={styles.content}>
        <Text as="div" color="inherit" hasCapsize type="supporting">
          {timeZoneScopeTypeToLabel[timeZoneScope.type]}
        </Text>
        <VStack gap={3}>
          <HStack align="center" justify="between">
            <HStack gap={2} wrap="wrap">
              <Text as="div" color="inherit" hasCapsize type="supporting" weight="semibold">
                {t('time-zone.time-zone')}
              </Text>
              {isLocalTzSelected && (
                <Text as="div" color="secondary" hasCapsize type="supporting">
                  {t('time-zone.local-time')}
                </Text>
              )}
            </HStack>
            {!isLocalTzSelected && (
              <Link
                color="accent"
                onClick={handleTimeZoneSelectLocal}
                type="supporting"
                weight="medium"
                xstyle={styles.link}
              >
                {t('time-zone.action.select-local-time-zone')}
              </Link>
            )}
          </HStack>

          <HStack align="end" gap={1}>
            <div {...stylex.props(styles.grow)}>
              <Typeahead
                handleRef={handleRef}
                hasEntriesOnFocus
                id="timezone"
                isLabelHidden
                label={t('time-zone.time-zone')}
                onChange={handleTimeZoneChange}
                placeholder={t('time-zone.action.search-for-timezone-placeholder')}
                renderItem={renderOption}
                searchSource={searchSource}
                startIcon={SearchIcon}
                value={selectedItem}
              />
            </div>
            <Button
              icon={SelectIcon}
              mode="bleed"
              onClick={handleOpenButtonClick}
              tooltipProps={{content: 'Open'}}
            />
          </HStack>
        </VStack>
      </VStack>
    </Dialog>
  )
}

export default DialogTimeZone
