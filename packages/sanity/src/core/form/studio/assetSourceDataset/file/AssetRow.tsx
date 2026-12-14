import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {ChevronUpIcon} from '@sanity/icons/ChevronUp'
import {DocumentIcon} from '@sanity/icons/Document'
import {LinkIcon} from '@sanity/icons/Link'
import {TrashIcon} from '@sanity/icons/Trash'
import {type Asset as AssetType} from '@sanity/types'
import {Box, Flex, Grid, Icon, Text, VStack} from '@sanity/ui'
import {clsx} from 'clsx'
import {type KeyboardEvent, type MouseEvent, useCallback, useMemo, useRef, useState} from 'react'
import {type Subscription} from 'rxjs'

import {Button} from '../../../../../ui-components/button/Button'
import {useToast} from '../../../../../ui-components/toast/useToast'
import {toneProps} from '../../../../../ui-components/tones/tones'
import {Tooltip} from '../../../../../ui-components/tooltip/Tooltip'
import {getHumanFriendlyBytes} from '../../../../field/types/file/diff/helpers'
import {useClient} from '../../../../hooks/useClient'
import {useRelativeTime} from '../../../../hooks/useRelativeTime'
import {useUnitFormatter} from '../../../../hooks/useUnitFormatter'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {DEFAULT_STUDIO_CLIENT_OPTIONS} from '../../../../studioClient'
import {AssetDeleteDialog} from '../shared/AssetDeleteDialog'
import {AssetMenu} from '../shared/AssetMenu'
import {AssetUsageDialog} from '../shared/AssetUsageDialog'
import {type AssetMenuAction} from '../types'
import {formatMimeType} from '../utils/mimeType'
import {cardIconWrapper, rowButton, rowCard, typeText} from './AssetRow.css'

interface RowProps {
  isMobile?: boolean
  asset: AssetType
  isSelected?: boolean
  onClick?: (event: MouseEvent) => void
  onKeyPress?: (event: KeyboardEvent) => void
  onDeleteFinished?: (assetId: string) => void
}

const STYLES_ROW_CARD = {
  position: 'relative',
} as const

const STYLES_ICON_CARD = {flexShrink: 0}
const STYLES_BUTTON_TEXT = {minWidth: 0}
const STYLES_ASSETMENU_WRAPPER = {
  zIndex: 3,
  marginTop: '-0.5rem',
  marginBottom: '-0.5rem',
}

export const AssetRow = (props: RowProps): React.JSX.Element => {
  const versionedClient = useClient(DEFAULT_STUDIO_CLIENT_OPTIONS)
  const toast = useToast()
  const deleteRef$ = useRef<Subscription>(undefined)
  const [showUsageDialog, setShowUsageDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const {asset, onClick, onKeyPress, onDeleteFinished, isSelected, isMobile} = props
  const {originalFilename, _id, mimeType, size, _createdAt} = asset
  const formattedTime = useRelativeTime(_createdAt, {useTemporalPhrase: true})
  const formattedMimeType = formatMimeType(mimeType)

  const formatUnit = useUnitFormatter({unitDisplay: 'short', maximumFractionDigits: 2})
  const formattedSize = getHumanFriendlyBytes(size, formatUnit)

  const showTooltip = (originalFilename || '').length > 37

  const {t} = useTranslation()
  const handleConfirmDelete = useCallback(() => {
    setShowDeleteDialog(true)
  }, [])

  const handleDeleteError = useCallback(
    (error: Error) => {
      toast.push({
        closable: true,
        status: 'error',
        title: t('asset-source.file.asset-list.delete-failed'),
        description: error.message,
      })
    },
    [t, toast],
  )

  const handleDeleteSuccess = useCallback(() => {
    toast.push({
      status: 'success',
      title: t('asset-source.file.asset-list.delete-successful'),
    })
  }, [t, toast])

  const handleDeleteAsset = useCallback(() => {
    setIsDeleting(true)

    deleteRef$.current = versionedClient.observable.delete(asset._id).subscribe({
      next: () => {
        setIsDeleting(false)
        onDeleteFinished?.(asset._id)
        setShowDeleteDialog(false)
        handleDeleteSuccess()
      },
      error: (err: Error) => {
        setIsDeleting(false)
        handleDeleteError(err)

        console.error('Could not delete asset', err)
      },
    })
  }, [
    asset._id,
    handleDeleteError,
    handleDeleteSuccess,
    onDeleteFinished,
    versionedClient.observable,
  ])

  const handleDialogClose = useCallback(() => {
    setShowUsageDialog(false)
    setShowDeleteDialog(false)
  }, [])

  const handleToggleUsageDialog = useCallback(() => {
    setShowUsageDialog(true)
  }, [])

  const handleToggleOpen = useCallback(() => {
    setIsOpen((prev) => !prev)
  }, [])

  const handleMenuAction = useCallback(
    (action: AssetMenuAction) => {
      if (action.type === 'delete') {
        handleConfirmDelete()
      }

      if (action.type === 'showUsage') {
        handleToggleUsageDialog()
      }
    },
    [handleConfirmDelete, handleToggleUsageDialog],
  )

  const usageDialog = useMemo(() => {
    return (
      showUsageDialog && (
        <AssetUsageDialog assetType="file" asset={asset} onClose={handleDialogClose} />
      )
    )
  }, [asset, handleDialogClose, showUsageDialog])

  const deleteDialog = useMemo(() => {
    return (
      showDeleteDialog && (
        <AssetDeleteDialog
          assetType="file"
          asset={asset}
          onClose={handleDialogClose}
          onDelete={handleDeleteAsset}
          isDeleting={isDeleting}
        />
      )
    )
  }, [asset, handleDeleteAsset, handleDialogClose, isDeleting, showDeleteDialog])

  if (isMobile) {
    return (
      <Box tone="default" paddingBottom={2} style={STYLES_ROW_CARD}>
        <Grid
          gridTemplateColumns="repeat(4, minmax(0, 1fr))"
          gap={1}
          style={{
            position: 'relative',
            gridTemplateColumns: '1fr 30px',
            opacity: isDeleting ? 0.5 : 1,
          }}
        >
          <button
            type="button"
            className={rowButton}
            data-id={_id}
            data-padding-y=""
            data-selected={isSelected ? '' : undefined}
            onClick={onClick}
          >
            <Flex gap={2} flexBasis="0%" flexGrow={2} alignItems="center">
              <Box
                as="span"
                className={clsx(cardIconWrapper, toneProps('transparent').className)}
                data-icon-wrapper=""
                padding={2}
                radius={2}
              >
                <Icon
                  muted
                  size={2}
                  icon={DocumentIcon}
                  style={{
                    ...STYLES_ICON_CARD,
                    margin: '-0.4375rem',
                    ...(isSelected && {color: 'var(--card-bg-color)'}),
                  }}
                />
              </Box>
              <Text
                size={1}
                align="left"
                truncate={1}
                style={STYLES_BUTTON_TEXT}
                as="div"
                trim={true}
              >
                {originalFilename}
              </Text>
            </Flex>
          </button>
          <Flex
            justifyContent="flex-end"
            alignItems="center"
            paddingRight={1}
            style={STYLES_ASSETMENU_WRAPPER}
          >
            <Button
              mode="bleed"
              onClick={handleToggleOpen}
              icon={isOpen ? ChevronUpIcon : ChevronDownIcon}
              tooltipProps={null}
            />
          </Flex>
        </Grid>
        {isOpen && (
          <>
            <Grid marginTop={3} gridTemplateColumns="repeat(3, minmax(0, 1fr))" gap={1}>
              <VStack gap={2}>
                <Text size={1} muted weight="medium" as="div" trim={true}>
                  {t('asset-source.file.asset-list.header.size')}
                </Text>
                <Text size={1} muted as="div" trim={true}>
                  {formattedSize}
                </Text>
              </VStack>
              <VStack gap={2}>
                <Text size={1} muted weight="medium" as="div" trim={true}>
                  {t('asset-source.file.asset-list.header.type')}
                </Text>
                <Text size={1} muted as="div" trim={true}>
                  {formattedMimeType}
                </Text>
              </VStack>
              <VStack gap={2}>
                <Text size={1} muted weight="medium" as="div" trim={true}>
                  {t('asset-source.file.asset-list.header.date-added')}
                </Text>
                <Text size={1} muted as="div" trim={true}>
                  {formattedTime}
                </Text>
              </VStack>
            </Grid>
            <Flex gap={2} marginTop={3} flexDirection="column">
              <Button
                tone="default"
                mode="ghost"
                text={t('asset-source.file.asset-list.action.show-usage.title')}
                onClick={handleToggleUsageDialog}
                icon={LinkIcon}
              />

              <Button
                tone="critical"
                mode="ghost"
                text={t('asset-source.file.asset-list.action.delete.title')}
                icon={TrashIcon}
                disabled={isSelected}
                tooltipProps={{
                  content: t(
                    isSelected
                      ? 'asset-source.file.asset-list.action.delete.disabled-cannot-delete-current-file'
                      : 'asset-source.file.asset-list.action.delete.title',
                  ),
                }}
                onClick={handleConfirmDelete}
              />
            </Flex>
          </>
        )}
        {usageDialog || deleteDialog}
      </Box>
    )
  }

  return (
    <Box
      tone="default"
      className={rowCard}
      data-selected={isSelected ? '' : undefined}
      paddingBottom={1}
      style={STYLES_ROW_CARD}
      radius={0}
      overflow="hidden"
      aria-selected={Boolean(isSelected)}
    >
      <Grid
        gridTemplateColumns="repeat(4, minmax(0, 1fr))"
        gap={1}
        data-id={_id}
        paddingY={1}
        style={{
          position: 'relative',
          gridTemplateColumns: '3fr 1fr 1fr 2fr 30px',
          opacity: isDeleting ? 0.5 : 1,
        }}
      >
        <button
          type="button"
          className={rowButton}
          data-id={_id}
          data-selected={isSelected ? '' : undefined}
          onClick={onClick}
          onKeyDown={onKeyPress}
          title={t('asset-source.file.asset-list.action.select-file.title', {
            filename: originalFilename,
          })}
        >
          <Flex
            data-custom-flex=""
            gap={2}
            flexBasis="0%"
            flexGrow={2}
            paddingRight={1}
            alignItems="center"
            data-id={_id}
          >
            <Box
              as="span"
              className={clsx(cardIconWrapper, toneProps('transparent').className)}
              data-icon-wrapper=""
              padding={2}
              radius={2}
              style={STYLES_ICON_CARD}
            >
              <Icon
                muted
                size={2}
                icon={DocumentIcon}
                style={{margin: '-0.4375rem', ...(isSelected && {color: 'var(--card-bg-color)'})}}
              />
            </Box>
            {showTooltip && (
              <Tooltip content={originalFilename}>
                <Text
                  size={1}
                  align="left"
                  truncate={1}
                  style={STYLES_BUTTON_TEXT}
                  as="div"
                  trim={true}
                >
                  {originalFilename}
                </Text>
              </Tooltip>
            )}

            {!showTooltip && (
              <Text
                size={1}
                align="left"
                truncate={1}
                style={STYLES_BUTTON_TEXT}
                as="div"
                trim={true}
              >
                {originalFilename}
              </Text>
            )}
          </Flex>
        </button>
        <Flex alignItems="center">
          <Text size={1} muted as="div" trim={true}>
            {formattedSize}
          </Text>
        </Flex>
        <Flex alignItems="center">
          <Box>
            <Text className={typeText} size={1} muted truncate={1} as="div" trim={true}>
              {formattedMimeType}
            </Text>
          </Box>
        </Flex>
        <Flex alignItems="center">
          <Text as="time" size={1} muted dateTime={_createdAt} trim={true}>
            {formattedTime}
          </Text>
        </Flex>
        <Flex
          justifyContent="flex-end"
          alignItems="center"
          paddingX={1}
          paddingY={1}
          style={STYLES_ASSETMENU_WRAPPER}
        >
          <AssetMenu border={false} isSelected={false} onAction={handleMenuAction} />
        </Flex>
      </Grid>
      {usageDialog || deleteDialog}
    </Box>
  )
}
