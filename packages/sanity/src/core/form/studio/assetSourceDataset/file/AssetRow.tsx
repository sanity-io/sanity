import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {ChevronUpIcon} from '@sanity/icons/ChevronUp'
import {DocumentIcon} from '@sanity/icons/Document'
import {LinkIcon} from '@sanity/icons/Link'
import {TrashIcon} from '@sanity/icons/Trash'
import {type Asset as AssetType} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  useCallback,
  useMemo,
  useRef,
  useState,
} from 'react'
import {type Subscription} from 'rxjs'

import {Button} from '../../../../../ui-components/button/Button'
import {Tooltip} from '../../../../../ui-components/tooltip/Tooltip'
import {StudioCard, useStudioToast} from '../../../../astryx'
import {getHumanFriendlyBytes} from '../../../../field/types/file/diff/helpers'
import {useClient} from '../../../../hooks/useClient'
import {useRelativeTime} from '../../../../hooks/useRelativeTime'
import {useUnitFormatter} from '../../../../hooks/useUnitFormatter'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {DEFAULT_STUDIO_CLIENT_OPTIONS} from '../../../../studioClient'
import {iconSizeStyles, mutedStyles} from '../../../inputs/arrays/common/typography'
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
  row: {
    position: 'relative',
  },
  // A selected row shows its text on the selection's colour
  selected: {
    '--card-fg-color': 'var(--card-bg-color)',
    '--card-muted-fg-color': 'var(--card-bg-color)',
    'color': 'var(--card-bg-color)',
  },
  desktopCard: {
    overflow: 'hidden',
    paddingBottom: primitives['--sanity-space-1'],
  },
  mobileCard: {
    paddingBottom: primitives['--sanity-space-2'],
  },
  desktopGrid: {
    display: 'grid',
    gap: primitives['--sanity-space-1'],
    gridTemplateColumns: '3fr 1fr 1fr 2fr 30px',
    paddingBlock: primitives['--sanity-space-1'],
    position: 'relative',
  },
  mobileGrid: {
    display: 'grid',
    gap: primitives['--sanity-space-1'],
    gridTemplateColumns: '1fr 30px',
    position: 'relative',
  },
  deleting: {
    opacity: 0.5,
  },
  // The button covers its whole row, through the pseudo-elements: `::after` is the hit area above
  // the other cells, `::before` the row's background, which turns on hover and focus
  rowButton: {
    '--row-button-bg': {
      'default': 'transparent',
      ':hover': 'var(--card-bg-color)',
      ':focus-within': 'var(--card-bg-color)',
    },
    '::after': {
      content: '""',
      height: '100%',
      left: 0,
      position: 'absolute',
      top: 0,
      width: '100%',
      zIndex: 2,
    },
    '::before': {
      backgroundColor: 'var(--row-button-bg)',
      borderRadius: 'inherit',
      content: '""',
      height: '100%',
      left: 0,
      pointerEvents: 'none',
      position: 'absolute',
      top: 0,
      width: '100%',
      zIndex: 0,
    },
    'appearance': 'none',
    'backgroundColor': 'transparent',
    'borderWidth': 0,
    'borderRadius': primitives['--sanity-radius-3'],
    'color': 'inherit',
    'cursor': 'pointer',
    'font': 'inherit',
    'margin': 0,
    'minWidth': 0,
    'outline': 'none',
    'padding': 0,
    'position': 'static',
    'textAlign': 'start',
  },
  rowButtonSelected: {
    '--row-button-bg': 'var(--card-focus-ring-color)',
  },
  mobileRowButton: {
    paddingBlock: primitives['--sanity-space-1'],
  },
  // Content paints above the row's background, which `::before` draws over the whole row
  cell: {
    alignItems: 'center',
    display: 'flex',
    minWidth: 0,
    position: 'relative',
  },
  name: {
    flexBasis: '0%',
    flexGrow: 2,
    minWidth: 0,
    paddingRight: primitives['--sanity-space-1'],
    position: 'relative',
  },
  mobileName: {
    position: 'relative',
  },
  iconCard: {
    backgroundColor: 'transparent',
    flexShrink: 0,
  },
  icon: {
    flexShrink: 0,
    margin: '-0.4375rem',
  },
  selectedIcon: {
    color: 'var(--card-bg-color)',
  },
  assetMenu: {
    marginBottom: '-0.5rem',
    marginTop: '-0.5rem',
    paddingBlock: primitives['--sanity-space-1'],
    paddingInline: primitives['--sanity-space-1'],
    zIndex: 3,
  },
  mobileMenu: {
    marginBottom: '-0.5rem',
    marginTop: '-0.5rem',
    paddingRight: primitives['--sanity-space-1'],
    zIndex: 3,
  },
  mobileDetails: {
    display: 'grid',
    gap: primitives['--sanity-space-1'],
    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
    marginTop: primitives['--sanity-space-3'],
  },
  mobileActions: {
    marginTop: primitives['--sanity-space-3'],
  },
  typeText: {
    overflowWrap: 'anywhere',
  },
  filename: {
    minWidth: 0,
  },
})

interface RowButtonProps {
  children: ReactNode
  className?: string
  isSelected?: boolean
  mobile?: boolean
  onClick?: (event: MouseEvent) => void
  onKeyPress?: (event: KeyboardEvent) => void
  title?: string
  id: string
}

function RowButton(props: RowButtonProps) {
  const {children, id, isSelected, mobile, onClick, onKeyPress, title} = props

  return (
    <button
      {...stylex.props(
        styles.rowButton,
        isSelected && styles.rowButtonSelected,
        mobile && styles.mobileRowButton,
      )}
      data-id={id}
      onClick={onClick}
      // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
      onKeyPress={onKeyPress}
      title={title}
      type="button"
    >
      {children}
    </button>
  )
}

function FileIcon({isSelected}: {isSelected?: boolean}) {
  return (
    <StudioCard as="span" padding={2} radius={2} tone="transparent" xstyle={styles.iconCard}>
      <Icon
        color="inherit"
        icon={DocumentIcon}
        size="lg"
        xstyle={[
          iconSizeStyles.size2,
          styles.icon,
          isSelected ? styles.selectedIcon : mutedStyles.text,
        ]}
      />
    </StudioCard>
  )
}

export const AssetRow = (props: RowProps): React.JSX.Element => {
  const versionedClient = useClient(DEFAULT_STUDIO_CLIENT_OPTIONS)
  const toast = useStudioToast()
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
      <StudioCard xstyle={[styles.row, styles.mobileCard]}>
        <div {...stylex.props(styles.mobileGrid, isDeleting && styles.deleting)}>
          <RowButton id={_id} isSelected={isSelected} mobile onClick={onClick}>
            <HStack align="center" gap={2} xstyle={styles.mobileName}>
              <FileIcon isSelected={isSelected} />
              <Text
                as="div"
                color="inherit"
                hasTruncateTooltip={false}
                justify="start"
                maxLines={1}
                type="supporting"
                xstyle={styles.filename}
              >
                {originalFilename}
              </Text>
            </HStack>
          </RowButton>
          <HStack align="center" justify="end" xstyle={styles.mobileMenu}>
            <Button
              icon={isOpen ? ChevronUpIcon : ChevronDownIcon}
              mode="bleed"
              onClick={handleToggleOpen}
              tooltipProps={null}
            />
          </HStack>
        </div>
        {isOpen && (
          <>
            <div {...stylex.props(styles.mobileDetails)}>
              <VStack gap={2}>
                <Text as="div" color="inherit" hasCapsize type="label" xstyle={mutedStyles.text}>
                  {t('asset-source.file.asset-list.header.size')}
                </Text>
                <Text
                  as="div"
                  color="inherit"
                  hasCapsize
                  type="supporting"
                  xstyle={mutedStyles.text}
                >
                  {formattedSize}
                </Text>
              </VStack>
              <VStack gap={2}>
                <Text as="div" color="inherit" hasCapsize type="label" xstyle={mutedStyles.text}>
                  {t('asset-source.file.asset-list.header.type')}
                </Text>
                <Text
                  as="div"
                  color="inherit"
                  hasCapsize
                  type="supporting"
                  xstyle={mutedStyles.text}
                >
                  {formattedMimeType}
                </Text>
              </VStack>
              <VStack gap={2}>
                <Text as="div" color="inherit" hasCapsize type="label" xstyle={mutedStyles.text}>
                  {t('asset-source.file.asset-list.header.date-added')}
                </Text>
                <Text
                  as="div"
                  color="inherit"
                  hasCapsize
                  type="supporting"
                  xstyle={mutedStyles.text}
                >
                  {formattedTime}
                </Text>
              </VStack>
            </div>
            <VStack gap={2} xstyle={styles.mobileActions}>
              <Button
                icon={LinkIcon}
                mode="ghost"
                onClick={handleToggleUsageDialog}
                text={t('asset-source.file.asset-list.action.show-usage.title')}
                tone="default"
              />

              <Button
                disabled={isSelected}
                icon={TrashIcon}
                mode="ghost"
                onClick={handleConfirmDelete}
                text={t('asset-source.file.asset-list.action.delete.title')}
                tone="critical"
                tooltipProps={{
                  content: t(
                    isSelected
                      ? 'asset-source.file.asset-list.action.delete.disabled-cannot-delete-current-file'
                      : 'asset-source.file.asset-list.action.delete.title',
                  ),
                }}
              />
            </VStack>
          </>
        )}
        {usageDialog || deleteDialog}
      </StudioCard>
    )
  }

  return (
    <StudioCard
      aria-selected={Boolean(isSelected)}
      radius={0}
      xstyle={[styles.row, styles.desktopCard, isSelected && styles.selected]}
    >
      <div data-id={_id} {...stylex.props(styles.desktopGrid, isDeleting && styles.deleting)}>
        <RowButton
          id={_id}
          isSelected={isSelected}
          onClick={onClick}
          onKeyPress={onKeyPress}
          title={t('asset-source.file.asset-list.action.select-file.title', {
            filename: originalFilename,
          })}
        >
          <HStack align="center" gap={2} xstyle={styles.name}>
            <FileIcon isSelected={isSelected} />
            {showTooltip ? (
              <Tooltip content={originalFilename}>
                <Text
                  as="div"
                  color="inherit"
                  hasTruncateTooltip={false}
                  justify="start"
                  maxLines={1}
                  type="supporting"
                  xstyle={styles.filename}
                >
                  {originalFilename}
                </Text>
              </Tooltip>
            ) : (
              <Text
                as="div"
                color="inherit"
                hasTruncateTooltip={false}
                justify="start"
                maxLines={1}
                type="supporting"
                xstyle={styles.filename}
              >
                {originalFilename}
              </Text>
            )}
          </HStack>
        </RowButton>
        <div {...stylex.props(styles.cell)}>
          <Text as="div" color="inherit" hasCapsize type="supporting" xstyle={mutedStyles.text}>
            {formattedSize}
          </Text>
        </div>
        <div {...stylex.props(styles.cell)}>
          <div>
            <Text
              as="div"
              color="inherit"
              hasTruncateTooltip={false}
              maxLines={1}
              type="supporting"
              xstyle={[mutedStyles.text, styles.typeText]}
            >
              {formattedMimeType}
            </Text>
          </div>
        </div>
        <div {...stylex.props(styles.cell)}>
          <time dateTime={_createdAt}>
            <Text as="span" color="inherit" hasCapsize type="supporting" xstyle={mutedStyles.text}>
              {formattedTime}
            </Text>
          </time>
        </div>
        <HStack align="center" justify="end" xstyle={styles.assetMenu}>
          <AssetMenu border={false} isSelected={false} onAction={handleMenuAction} />
        </HStack>
      </div>
      {usageDialog || deleteDialog}
    </StudioCard>
  )
}
