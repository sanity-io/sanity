import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {type EditableReleaseDocument, type ReleaseType} from '@sanity/client'
import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {InfoOutlineIcon} from '@sanity/icons/InfoOutline'
import * as stylex from '@stylexjs/stylex'
import {addHours} from 'date-fns/addHours'
import {startOfHour} from 'date-fns/startOfHour'
import {
  type ComponentType,
  type MouseEventHandler,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react'

import {Button} from '../../../../ui-components/button/Button'
import {Menu} from '../../../../ui-components/menu/Menu'
import {MenuButton} from '../../../../ui-components/menuButton/MenuButton'
import {MenuItem} from '../../../../ui-components/menuItem/MenuItem'
import {Tooltip} from '../../../../ui-components/tooltip/Tooltip'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {CONTENT_RELEASES_TIME_ZONE_SCOPE} from '../../../studio/constants'
import {hasStoredReleaseData, useReleaseFormStorage} from '../../hooks/useReleaseFormStorage'
import {asReleaseMetadata, toReleaseMetadataRecord} from '../../metadata/mergeReleaseMetadata'
import {useReleaseCustomMetadataFields} from '../../metadata/useReleaseCustomMetadataFields'
import {isReleaseType} from '../../store/types'
import {DEFAULT_RELEASE_TYPE, RELEASE_TYPES_TONES} from '../../util/const'
import {ReleaseAvatar} from '../ReleaseAvatar'
import {ScheduleDatePicker} from '../ScheduleDatePicker'
import {ReleaseMetadataForm} from './ReleaseMetadataForm'
import {TitleDescriptionForm} from './TitleDescriptionForm'

const styles = stylex.create({
  tooltip: {
    maxWidth: 320 - 16,
  },
  trigger: {
    justifyContent: 'space-between',
    width: '100%',
  },
  triggerContent: {
    alignItems: 'center',
    display: 'flex',
    flex: 1,
    justifyContent: 'space-between',
  },
  panel: {
    flex: 1,
    outline: 'none',
  },
})

/** @internal */
export function ReleaseForm(props: {
  onChange: (params: EditableReleaseDocument) => void
  onValidityChange?: (valid: boolean) => void
  value: EditableReleaseDocument
}): React.JSX.Element {
  const {onChange, onValidityChange, value} = props
  const {releaseType = DEFAULT_RELEASE_TYPE, intendedPublishAt} = value.metadata || {}
  const {t} = useTranslation()
  const {getStoredReleaseData, saveReleaseDataToStorage} = useReleaseFormStorage()
  const {enabled: metadataFieldsEnabled, fields: metadataFields} = useReleaseCustomMetadataFields()

  const id = value._id
  // Recovery is a mount action. A parent that passes a new onChange each render
  // must not restore again after seeding writes the same draft back to storage.
  const didRestore = useRef(false)

  useEffect(() => {
    if (metadataFieldsEnabled) return
    // The form is not mounted. Create must not stay disabled waiting for it.
    onValidityChange?.(true)
  }, [metadataFieldsEnabled, onValidityChange])

  useEffect(() => {
    if (didRestore.current) return
    didRestore.current = true
    const storedData = getStoredReleaseData()
    if (!storedData || !hasStoredReleaseData(storedData)) return
    onChange({
      _id: id,
      metadata: asReleaseMetadata({
        title: storedData.title,
        description: storedData.description,
        releaseType: storedData.releaseType ?? DEFAULT_RELEASE_TYPE,
        intendedPublishAt: storedData.intendedPublishAt,
        ...(metadataFieldsEnabled ? storedData.fields : {}),
      }),
    })
  }, [getStoredReleaseData, id, metadataFieldsEnabled, onChange])

  const handleOnChangeAndStorage = useCallback(
    (updatedValue: EditableReleaseDocument) => {
      onChange(updatedValue)
      const record = toReleaseMetadataRecord(updatedValue.metadata)
      const fields = Object.fromEntries(
        metadataFields.flatMap((field) => {
          const fieldValue = record[field.name]
          return fieldValue === undefined ? [] : [[field.name, fieldValue]]
        }),
      )
      saveReleaseDataToStorage({
        title: updatedValue.metadata.title,
        description: updatedValue.metadata.description,
        releaseType: updatedValue.metadata.releaseType,
        intendedPublishAt: updatedValue.metadata.intendedPublishAt,
        fields,
      })
    },
    [metadataFields, onChange, saveReleaseDataToStorage],
  )

  const handleBundlePublishAtCalendarChange = useCallback(
    (date: Date) => {
      handleOnChangeAndStorage({
        ...value,
        metadata: {...value.metadata, intendedPublishAt: date.toISOString()},
      })
    },
    [handleOnChangeAndStorage, value],
  )

  const handleReleaseTypeChange = useCallback<MouseEventHandler<HTMLButtonElement>>(
    (event) => {
      const pickedReleaseType = event.currentTarget.dataset.value

      if (!isReleaseType(pickedReleaseType)) {
        return
      }

      // select the start of the next hour
      const nextInputValue = startOfHour(addHours(new Date(), 1))

      handleOnChangeAndStorage({
        ...value,
        metadata: {
          ...value.metadata,
          releaseType: pickedReleaseType,
          intendedPublishAt:
            (pickedReleaseType === 'scheduled' && nextInputValue.toISOString()) || undefined,
        },
      })
    },
    [handleOnChangeAndStorage, value],
  )

  const handleTitleDescriptionChange = useCallback(
    (updatedRelease: EditableReleaseDocument) => {
      handleOnChangeAndStorage({
        ...value,
        metadata: {
          ...value.metadata,
          title: updatedRelease.metadata.title,
          description: updatedRelease.metadata.description,
        },
      })
    },
    [handleOnChangeAndStorage, value],
  )

  const handleMetadataChange = useCallback(
    (metadata: EditableReleaseDocument['metadata']) => {
      handleOnChangeAndStorage({
        ...value,
        metadata,
      })
    },
    [handleOnChangeAndStorage, value],
  )

  const menuButtonId = useId()
  const menuLabelId = useId()
  const [menuButton, setMenuButton] = useState<HTMLElement | null>(null)

  return (
    <VStack gap={5}>
      <VStack gap={4}>
        <HStack gap={2} align="center">
          <label htmlFor={menuButtonId} id={menuLabelId}>
            <Text as="div" hasCapsize>
              {t('release.dialog.tooltip.title')}
            </Text>
          </label>
          <Tooltip
            content={
              <VStack gap={3} xstyle={styles.tooltip}>
                <Text as="div" hasCapsize type="supporting">
                  {t('release.dialog.tooltip.description')}
                </Text>
                <Text as="div" color="secondary" hasCapsize type="supporting">
                  {t('release.dialog.tooltip.note')}
                </Text>
              </VStack>
            }
            delay={0}
            placement="right-start"
            portal
          >
            <Icon color="secondary" icon={InfoOutlineIcon} size="md" />
          </Tooltip>
        </HStack>
        <VStack gap={3}>
          <MenuButton
            id={menuButtonId}
            ref={setMenuButton}
            button={
              <Button
                // The button names itself from its text; the label is its name, as it was
                aria-labelledby={menuLabelId}
                className={stylex.props(styles.trigger).className}
                mode="ghost"
                text={t(`release.type.${releaseType}`)}
                tooltipProps={null}
              >
                <span {...stylex.props(styles.triggerContent)}>
                  <ReleaseTypeOption
                    text={t(`release.type.${releaseType}`)}
                    releaseType={releaseType}
                  />
                  <Icon icon={ChevronDownIcon} size="md" />
                </span>
              </Button>
            }
            popover={{
              placement: 'bottom',
              matchReferenceWidth: true,
              // Match pre-v4 `boundaryElement` (applied to both floating and reference).
              floatingBoundary: menuButton,
              referenceBoundary: menuButton,
            }}
            menu={
              <Menu>
                {/* oxlint-disable-next-line typescript/no-unsafe-type-assertion */}
                {(Object.keys(RELEASE_TYPES_TONES) as ReleaseType[]).map((type) => (
                  <MenuItem
                    key={type}
                    data-value={type}
                    onClick={handleReleaseTypeChange}
                    renderMenuItem={() => (
                      <ReleaseTypeOption text={t(`release.type.${type}`)} releaseType={type} />
                    )}
                  />
                ))}
              </Menu>
            }
          />
          <HStack gap={1}>
            {releaseType === 'scheduled' && (
              <div
                aria-labelledby="release-timing-at-time-tab"
                id="release-timing-at-time"
                role="tabpanel"
                tabIndex={-1}
                {...stylex.props(styles.panel)}
              >
                <ScheduleDatePicker
                  value={intendedPublishAt ? new Date(intendedPublishAt) : undefined}
                  onChange={handleBundlePublishAtCalendarChange}
                  timeZoneScope={CONTENT_RELEASES_TIME_ZONE_SCOPE}
                />
              </div>
            )}
          </HStack>
        </VStack>
      </VStack>
      <TitleDescriptionForm release={value} onChange={handleTitleDescriptionChange} />
      {metadataFieldsEnabled ? (
        <ReleaseMetadataForm
          metadata={value.metadata}
          onChange={handleMetadataChange}
          onValidityChange={onValidityChange}
        />
      ) : null}
    </VStack>
  )
}

const ReleaseTypeOption: ComponentType<{
  text: string
  releaseType: ReleaseType
}> = ({releaseType, text}) => (
  <HStack gap={3} align="center">
    <ReleaseAvatar padding={1} releaseType={releaseType} />
    <Text as="div" color="inherit" hasCapsize>
      {text}
    </Text>
  </HStack>
)
