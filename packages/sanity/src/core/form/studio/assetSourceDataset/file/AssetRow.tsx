import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {ChevronUpIcon} from '@sanity/icons/ChevronUp'
import {DocumentIcon} from '@sanity/icons/Document'
import {LinkIcon} from '@sanity/icons/Link'
import {TrashIcon} from '@sanity/icons/Trash'
import {type Asset as AssetType} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  useCallback,
  useMemo,
  useRef,
  useState,
} from 'react'
import {type Subscription} from 'rxjs'

import {Button, Card, useToast, Text, Flex, Grid, Box, VStack, Icon} from '../../../../../kit'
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

interface RowProps {
  isMobile?: boolean
  asset: AssetType
  isSelected?: boolean
  onClick?: (event: MouseEvent) => void
  onKeyPress?: (event: KeyboardEvent) => void
  onDeleteFinished?: (assetId: string) => void
}

const styles = stylex.create({
  iconWrapper: {
    backgroundColor: 'transparent',
    flexShrink: 0,
  },
  rowButton: {
    boxShadow: 'none',
    cursor: 'pointer',
    minWidth: 0,
    position: 'static',
  },
  // The highlight sits behind the row's content and the cover above it, so the whole grid row is
  // the button's click target. Both are positioned against the grid, as the button is static.
  highlight: {
    borderRadius: 'inherit',
    height: '100%',
    left: 0,
    pointerEvents: 'none',
    position: 'absolute',
    top: 0,
    width: '100%',
    zIndex: 0,
  },
  highlightSelected: {
    backgroundColor: 'var(--card-focus-ring-color)',
  },
  highlightIdle: {
    backgroundColor: {
      default: null,
      [stylex.when.ancestor(':hover')]: 'var(--card-bg-color)',
      [stylex.when.ancestor(':focus-within')]: 'var(--card-bg-color)',
    },
  },
  cover: {
    height: '100%',
    left: 0,
    // The kit Button's content ignores the pointer; the cover takes it back so the whole row,
    // size, type and date columns included, clicks and hovers the button.
    pointerEvents: 'auto',
    position: 'absolute',
    top: 0,
    width: '100%',
    zIndex: 2,
  },
  typeText: {
    overflowWrap: 'anywhere',
  },
})

const BUTTON_MARKER = stylex.props(stylex.defaultMarker()).className

const SELECTED_COLORS = {
  '--card-muted-fg-color': 'var(--card-bg-color)',
  '--card-fg-color': 'var(--card-bg-color)',
} as CSSProperties

function RowButtonOverlays(props: {isSelected?: boolean}) {
  return (
    <>
      <span
        {...stylex.props(
          styles.highlight,
          props.isSelected ? styles.highlightSelected : styles.highlightIdle,
        )}
      />
      <span {...stylex.props(styles.cover)} />
    </>
  )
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
      <Card paddingBottom={2} style={STYLES_ROW_CARD}>
        <Grid
          gridTemplateColumns="repeat(4, minmax(0, 1fr))"
          gap={1}
          style={{
            position: 'relative',
            gridTemplateColumns: '1fr 30px',
            opacity: isDeleting ? 0.5 : 1,
          }}
        >
          <Button
            className={BUTTON_MARKER}
            xstyle={styles.rowButton}
            style={isSelected ? SELECTED_COLORS : undefined}
            mode="bleed"
            padding={0}
            data-id={_id}
            onClick={onClick}
            paddingY={1}
            radius={2}
          >
            <RowButtonOverlays isSelected={isSelected} />
            <Flex gap={2} flexBasis="0%" flexGrow={2} alignItems="center">
              <Card as="span" xstyle={styles.iconWrapper} padding={2} tone="transparent" radius={2}>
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
              </Card>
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
          </Button>
          <Flex
            justifyContent="flex-end"
            alignItems="center"
            paddingRight={1}
            style={STYLES_ASSETMENU_WRAPPER}
          >
            <Button
              mode="bleed"
              fontSize={1}
              padding={2}
              onClick={handleToggleOpen}
              icon={isOpen ? ChevronUpIcon : ChevronDownIcon}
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
                fontSize={1}
                tone="default"
                mode="ghost"
                text={t('asset-source.file.asset-list.action.show-usage.title')}
                onClick={handleToggleUsageDialog}
                icon={LinkIcon}
              />

              <Button
                fontSize={1}
                tone="critical"
                mode="ghost"
                text={t('asset-source.file.asset-list.action.delete.title')}
                icon={TrashIcon}
                disabled={isSelected}
                title={t(
                  isSelected
                    ? 'asset-source.file.asset-list.action.delete.disabled-cannot-delete-current-file'
                    : 'asset-source.file.asset-list.action.delete.title',
                )}
                onClick={handleConfirmDelete}
              />
            </Flex>
          </>
        )}
        {usageDialog || deleteDialog}
      </Card>
    )
  }

  return (
    <Card
      paddingBottom={1}
      style={isSelected ? {...STYLES_ROW_CARD, ...SELECTED_COLORS} : STYLES_ROW_CARD}
      radius={0}
      overflow={'hidden'}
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
        <Button
          className={BUTTON_MARKER}
          xstyle={styles.rowButton}
          style={isSelected ? SELECTED_COLORS : undefined}
          mode="bleed"
          data-id={_id}
          onClick={onClick}
          padding={0}
          // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
          onKeyPress={onKeyPress}
          title={t('asset-source.file.asset-list.action.select-file.title', {
            filename: originalFilename,
          })}
          radius={2}
        >
          <RowButtonOverlays isSelected={isSelected} />
          <Flex
            style={isSelected ? SELECTED_COLORS : undefined}
            gap={2}
            flexBasis="0%"
            flexGrow={2}
            paddingRight={1}
            alignItems="center"
            onClick={onClick}
            // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
            onKeyPress={onKeyPress}
            data-id={_id}
          >
            <Card
              as="span"
              xstyle={styles.iconWrapper}
              padding={2}
              tone="transparent"
              radius={2}
              style={STYLES_ICON_CARD}
            >
              <Icon
                muted
                size={2}
                icon={DocumentIcon}
                style={{margin: '-0.4375rem', ...(isSelected && {color: 'var(--card-bg-color)'})}}
              />
            </Card>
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
        </Button>
        <Flex alignItems="center">
          <Text size={1} muted as="div" trim={true}>
            {formattedSize}
          </Text>
        </Flex>
        <Flex alignItems="center">
          <Box>
            <Text xstyle={styles.typeText} size={1} muted truncate={1} as="div" trim={true}>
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
    </Card>
  )
}
