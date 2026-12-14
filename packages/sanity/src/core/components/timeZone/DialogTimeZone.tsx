import {primitives, semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import {SearchIcon} from '@sanity/icons/Search'
import * as stylex from '@stylexjs/stylex'
import {useCallback, useMemo, useState} from 'react'

import {Autocomplete, Box, Flex, Inline, Link, Text, VStack} from '../../../kit'
import {Dialog} from '../../../ui-components/dialog/Dialog'
import {type TimeZoneScope, type TimeZoneScopeType, useTimeZone} from '../../hooks/useTimeZone'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {type NormalizedTimeZone} from '../../studio/timezones/types'

export interface DialogTimeZoneProps {
  onClose?: () => void
  timeZoneScope: TimeZoneScope
}

const styles = stylex.create({
  city: {
    color: 'var(--card-fg-color)',
    fontWeight: primitives['--sanity-font-text-weight-medium'],
    marginLeft: '1em',
  },
  offset: {
    color: 'var(--card-muted-fg-color)',
    fontWeight: primitives['--sanity-font-text-weight-medium'],
  },
  alternativeName: {
    color: semantic['--sanity-color-input-default-read-only-fg'],
    float: 'right',
  },
  link: {
    cursor: 'pointer',
    color: 'var(--card-link-color)',
  },
})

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

  const handleTimeZoneChange = useCallback(
    (value: string) => {
      if (!value) {
        setSelectedTz(undefined)
        return
      }
      setShowAllOptions(false)
      setSelectedTz(getTimeZone(value))
    },
    [getTimeZone],
  )

  const handleQueryChange = useCallback((newQuery: string | null) => {
    if (newQuery) {
      setShowAllOptions(false)
    }
  }, [])

  const handleAutocompleteOpenButtonClick = useCallback(() => {
    setShowAllOptions(true)
  }, [])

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

  const renderOption = useCallback((option: NormalizedTimeZone) => {
    return (
      <Box padding={3}>
        <Text size={1} truncate={1} as="div" trim={true}>
          <span {...stylex.props(styles.city)}>{option.city}</span>
          <span {...stylex.props(styles.offset)}>
            {' '}
            ({'GMT'}
            {option.offset})
          </span>

          <span {...stylex.props(styles.alternativeName)}>{option.alternativeName}</span>
        </Text>
      </Box>
    )
  }, [])
  const renderValue = useCallback((_value: string, option?: NormalizedTimeZone) => {
    if (!option) return ''
    return `${option.alternativeName} (${option.namePretty})`
  }, [])

  const filterOption = useCallback(
    (filterQuery: string, option: NormalizedTimeZone) => {
      // Always show all options if dropdown button was clicked
      // Otherwise use standard filtering
      if (showAllOptions || filterQuery === '') return true
      const searchText = `${option.city} (GMT${option.offset}) ${option.alternativeName}`
      return searchText.toLowerCase().includes(filterQuery.toLowerCase())
    },
    [showAllOptions],
  )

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
      <Flex padding={4} gap={5} flexDirection="column">
        <Text size={1} as="div" trim={true}>
          {timeZoneScopeTypeToLabel[timeZoneScope.type]}
        </Text>
        <VStack gap={3}>
          <Flex alignItems="center" justifyContent="space-between">
            <Inline gap={2}>
              <Text size={1} weight="semibold" as="div" trim={true}>
                {t('time-zone.time-zone')}
              </Text>
              {isLocalTzSelected && (
                <Text muted size={1} as="div" trim={true}>
                  {t('time-zone.local-time')}
                </Text>
              )}
            </Inline>
            {!isLocalTzSelected && (
              <Text size={1} weight="medium" as="div" trim={true}>
                <Link onClick={handleTimeZoneSelectLocal} xstyle={styles.link} underlined={false}>
                  {t('time-zone.action.select-local-time-zone')}
                </Link>
              </Text>
            )}
          </Flex>

          <Autocomplete
            clearButton
            fontSize={2}
            icon={SearchIcon}
            id="timezone"
            onChange={handleTimeZoneChange}
            onQueryChange={handleQueryChange}
            openButton={{onClick: handleAutocompleteOpenButtonClick}}
            options={allTimeZones}
            padding={4}
            filterOption={filterOption}
            placeholder={t('time-zone.action.search-for-timezone-placeholder')}
            renderOption={renderOption}
            renderValue={renderValue}
            tabIndex={-1}
            value={selectedTz?.value}
          />
        </VStack>
      </Flex>
    </Dialog>
  )
}

export default DialogTimeZone
