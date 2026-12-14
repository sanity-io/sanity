import {VStack} from '@astryxdesign/core/VStack'
import {media, primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {TrashIcon} from '@sanity/icons/Trash'
import {type Asset as AssetType} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {useMemo} from 'react'

import {Dialog} from '../../../../../ui-components/dialog/Dialog'
import {LoadingBlock} from '../../../../components/loadingBlock/LoadingBlock'
import {useLegacyReferringDocuments} from '../../../../hooks/useReferringDocuments'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {AssetUsageList} from './AssetUsageList'
import {ConfirmMessage} from './ConfirmMessage'

const styles = stylex.create({
  loading: {
    padding: primitives['--sanity-space-4'],
  },
  // The space around the content grows with the viewport
  results: {
    paddingBlock: {
      default: primitives['--sanity-space-3'],
      [media.media0]: primitives['--sanity-space-3'],
      [media.media1]: primitives['--sanity-space-3'],
      [media.media2]: primitives['--sanity-space-4'],
    },
    paddingInline: {
      default: primitives['--sanity-space-2'],
      [media.media0]: primitives['--sanity-space-3'],
      [media.media1]: primitives['--sanity-space-4'],
    },
  },
})

export interface UsageDialogProps {
  assetType: 'file' | 'image'
  asset: AssetType
  isDeleting?: boolean
  onClose: () => void
  onDelete: () => void
}

export function AssetDeleteDialog({
  asset,
  assetType,
  isDeleting = false,
  onClose,
  onDelete,
}: UsageDialogProps) {
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  const {isLoading, referringDocuments} = useLegacyReferringDocuments(asset._id)

  const publishedDocuments = useMemo(() => {
    const drafts = referringDocuments.reduce<string[]>(
      (acc, doc) => (doc._id.startsWith('drafts.') ? acc.concat(doc._id.slice(7)) : acc),
      [],
    )

    return referringDocuments.filter((doc) => !drafts.includes(doc._id))
  }, [referringDocuments])

  const hasResults = publishedDocuments.length > 0

  const {t} = useTranslation()

  return (
    <Dialog
      __unstable_autoFocus={isLoading}
      footer={{
        cancelButton: {
          onClick: onClose,
          text: t('asset-source.delete-dialog.action.cancel'),
        },
        confirmButton: {
          disabled: hasResults,
          icon: TrashIcon,
          loading: isDeleting,
          onClick: onDelete,
          text: t('asset-source.delete-dialog.action.delete'),
        },
      }}
      header={t('asset-source.delete-dialog.header', {context: assetType})}
      id="asset-dialog"
      onClickOutside={onClose}
      onClose={onClose}
      width={1}
    >
      {isLoading ? (
        <div {...stylex.props(styles.loading)}>
          <LoadingBlock showText />
        </div>
      ) : (
        <VStack gap={1} xstyle={hasResults ? styles.results : undefined}>
          <ConfirmMessage asset={asset} assetType={assetType} hasResults={hasResults} />

          {hasResults && (
            <AssetUsageList
              asset={asset}
              referringDocuments={publishedDocuments}
              assetType={assetType}
            />
          )}
        </VStack>
      )}
    </Dialog>
  )
}
