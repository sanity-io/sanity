import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {type Asset} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {memo, useCallback, useEffect, useMemo, useRef, useState} from 'react'
import {type Subscription} from 'rxjs'

import {useStudioToast} from '../../../../astryx'
import {LoadingBlock} from '../../../../components/loadingBlock/LoadingBlock'
import {useClient} from '../../../../hooks/useClient'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {DEFAULT_STUDIO_CLIENT_OPTIONS} from '../../../../studioClient'
import {AssetDeleteDialog} from '../shared/AssetDeleteDialog'
import {AssetMenu} from '../shared/AssetMenu'
import {AssetUsageDialog} from '../shared/AssetUsageDialog'
import {type AssetMenuAction} from '../types'

interface AssetProps {
  asset: Asset
  isSelected: boolean
  onClick?: (event: React.MouseEvent) => void
  onKeyPress?: (event: React.KeyboardEvent) => void
  onDeleteFinished: (assetId: string) => void
}

// Get pixel density of the current device
const DPI =
  typeof window === 'undefined' || !window.devicePixelRatio
    ? 1
    : Math.round(window.devicePixelRatio)

const styles = stylex.create({
  root: {
    display: 'grid',
    position: 'relative',
  },
  button: {
    appearance: 'none',
    backgroundColor: {
      'default': semantic['--sanity-color-ghost-default-enabled-bg'],
      ':hover': semantic['--sanity-color-ghost-default-hovered-bg'],
    },
    borderColor: semantic['--sanity-color-ghost-default-enabled-border'],
    borderRadius: primitives['--sanity-radius-2'],
    borderStyle: 'solid',
    borderWidth: 1,
    boxSizing: 'border-box',
    color: semantic['--sanity-color-ghost-default-enabled-fg'],
    cursor: 'default',
    display: 'block',
    font: 'inherit',
    margin: 0,
    outline: {
      'default': 'none',
      ':focus-visible': `${semantic['--sanity-focus-ring-width']} solid ${semantic['--sanity-color-focus-ring']}`,
    },
    padding: 2,
    width: '100%',
  },
  selected: {
    backgroundColor: semantic['--sanity-color-ghost-default-selected-bg'],
    borderColor: semantic['--sanity-color-ghost-default-selected-border'],
    color: semantic['--sanity-color-ghost-default-selected-fg'],
  },
  container: {
    // The checkered backdrop of a transparent image
    backgroundImage:
      'repeating-conic-gradient(var(--card-bg-color) 0% 25%, var(--card-muted-bg-color) 0% 50%)',
    backgroundSize: '16px 16px',
    paddingBottom: '100%',
    position: 'relative',
    zIndex: 1,
  },
  image: {
    display: 'block',
    height: '100%',
    left: 0,
    objectFit: 'contain',
    position: 'absolute',
    top: 0,
    width: '100%',
    zIndex: 1,
  },
  menu: {
    boxSizing: 'border-box',
    position: 'absolute',
    right: 3,
    top: 3,
    zIndex: 2,
    // If hover is supported, hide the menu until the user hovers or focuses the asset. Opacity keeps
    // the buttons focusable.
    opacity: {
      '@media (hover: hover)': {
        'default': 0,
        ':focus-within': 1,
        [stylex.when.ancestor(':hover')]: 1,
        [stylex.when.ancestor(':focus-within')]: 1,
      },
    },
  },
})

export const AssetThumb = memo(function AssetThumb(props: AssetProps) {
  const versionedClient = useClient(DEFAULT_STUDIO_CLIENT_OPTIONS)
  const toast = useStudioToast()
  const deleteRef$ = useRef<Subscription>(undefined)
  const {asset, onClick, onKeyPress, onDeleteFinished, isSelected} = props
  const [showUsageDialog, setShowUsageDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const {t} = useTranslation()

  useEffect(() => {
    return () => {
      if (deleteRef$.current) {
        deleteRef$.current.unsubscribe()
      }
    }
  }, [])

  const handleConfirmDelete = useCallback(() => {
    setShowDeleteDialog(true)
  }, [setShowDeleteDialog])

  const handleDialogClose = useCallback(() => {
    setShowUsageDialog(false)
    setShowDeleteDialog(false)
  }, [setShowUsageDialog, setShowDeleteDialog])

  const handleToggleUsageDialog = useCallback(() => {
    setShowUsageDialog(true)
  }, [setShowUsageDialog])

  const handleDeleteError = useCallback(
    (error: {message: string}) => {
      toast.push({
        closable: true,
        status: 'error',
        title: t('asset-source.image.asset-list.delete-failed'),
        description: error.message,
      })
    },
    [t, toast],
  )

  const handleDeleteSuccess = useCallback(() => {
    toast.push({
      status: 'success',
      title: t('asset-source.image.asset-list.delete-successful'),
    })
  }, [t, toast])

  const handleDeleteAsset = useCallback(() => {
    setIsDeleting(true)

    deleteRef$.current = versionedClient.observable.delete(asset._id).subscribe({
      next: () => {
        setIsDeleting(false)
        onDeleteFinished(asset._id)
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

  // const {asset, onClick, onKeyPress, isSelected} = props
  const {originalFilename, _id, url} = asset
  const imgH = 200 * Math.max(1, DPI)

  // Mead can't convert gifs, so we might end up with large gifs that will cause the source window to use a lot of CPU
  // We instead force them to display as jpgs
  const imageUrl = url.includes('.gif')
    ? `${url}?h=${imgH}&fit=max&fm=jpg`
    : `${url}?h=${imgH}&fit=max`

  return (
    <div {...stylex.props(styles.root, stylex.defaultMarker())}>
      <button
        {...stylex.props(styles.button, isSelected && styles.selected)}
        data-id={_id}
        data-selected={isSelected ? '' : undefined}
        onClick={onClick}
        // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
        onKeyPress={onKeyPress}
        tabIndex={0}
        type="button"
      >
        <div {...stylex.props(styles.container)}>
          <img
            {...stylex.props(styles.image)}
            alt={originalFilename}
            src={imageUrl}
            referrerPolicy="strict-origin-when-cross-origin"
          />
          {isDeleting && <LoadingBlock />}
        </div>
      </button>
      <div {...stylex.props(styles.menu)}>
        <AssetMenu isSelected={isSelected} onAction={handleMenuAction} />
      </div>
      {usageDialog || deleteDialog}
    </div>
  )
})
