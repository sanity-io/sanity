import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import {Box, Flex, Grid, Icon, Text} from '@sanity/ui'
import {type CSSProperties} from 'react'

import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {Translate} from '../../../../i18n/Translate'
import {checkered} from '../../../inputs/files/common/checkered.css'
import {type UsageDialogProps} from './AssetDeleteDialog'

type ConfirmMessageProps = Omit<UsageDialogProps, 'onClose' | 'onDelete'> & {
  hasResults?: boolean
}

const STYLE_ASSET_IMAGE: CSSProperties = {
  maxWidth: '100%',
  height: '120px',
  objectFit: 'contain',
  objectPosition: 'center',
}
const STYLE_CONFIRM_CARD: CSSProperties = {
  gridColumn: 'span 1',
  overflow: 'hidden',
  display: 'flex',
  alignSelf: 'center',
  justifyContent: 'center',
}
const STYLE_IMAGE_WRAPPER: CSSProperties = {height: '100%'}

export const ConfirmMessage = ({asset, assetType, hasResults = false}: ConfirmMessageProps) => {
  const isImage = assetType === 'image'
  const {t} = useTranslation()

  if (hasResults) {
    return (
      <Box tone="caution" padding={[3, 3, 4]} border radius={2} marginBottom={3}>
        <Grid gridTemplateColumns="repeat(3, minmax(0, 1fr))" gap={[2, 3, 4]}>
          <Flex
            gap={[3, 4]}
            alignItems="center"
            style={{gridColumn: isImage ? 'span 2' : 'span 3'}}
          >
            <Icon
              muted
              icon={WarningOutlineIcon}
              tone="caution"
              style={{margin: '-0.4375rem', flexShrink: 0}}
            />
            <Text size={1} as="div" trim={true} tone="caution">
              {t(`asset-source.delete-dialog.usage-list.warning-${assetType}-is-in-use`, {
                context: asset.originalFilename ? 'named' : 'unnamed',
                filename: asset.originalFilename,
              })}
            </Text>
          </Flex>
          {isImage && (
            <Box tone="default" className={checkered} border radius={1} style={STYLE_CONFIRM_CARD}>
              <Flex alignItems="center" justifyContent="center" style={STYLE_IMAGE_WRAPPER}>
                <img
                  src={`${asset.url}?w=200`}
                  style={STYLE_ASSET_IMAGE}
                  alt={t('asset-source.delete-dialog.usage-list.image-preview-alt')}
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              </Flex>
            </Box>
          )}
        </Grid>
      </Box>
    )
  }

  return (
    <Box tone="default" paddingX={[2, 3, 4]} paddingY={[3, 3, 3, 4]}>
      <Grid gridTemplateColumns="repeat(3, minmax(0, 1fr))" gap={3}>
        <Flex style={{gridColumn: isImage ? 'span 2' : 'span 3'}} alignItems="center">
          <Text as="div" trim={true}>
            <Translate
              t={t}
              i18nKey={`asset-source.delete-dialog.usage-list.confirm-delete-${assetType}`}
              context={asset.originalFilename ? 'named' : 'unnamed'}
              values={{filename: asset.originalFilename}}
            />
          </Text>
        </Flex>
        {isImage && (
          <Box tone="default" className={checkered} border radius={1} style={STYLE_CONFIRM_CARD}>
            <Flex alignItems="center" justifyContent="center" style={STYLE_IMAGE_WRAPPER}>
              <img
                src={`${asset.url}?w=200`}
                style={STYLE_ASSET_IMAGE}
                alt={t('asset-source.delete-dialog.usage-list.image-preview-alt')}
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </Flex>
          </Box>
        )}
      </Grid>
    </Box>
  )
}
