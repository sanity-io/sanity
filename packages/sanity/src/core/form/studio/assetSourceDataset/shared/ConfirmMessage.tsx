import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {media, primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import * as stylex from '@stylexjs/stylex'

import {StudioCard} from '../../../../astryx'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {Translate} from '../../../../i18n/Translate'
import {iconSizeStyles} from '../../../inputs/arrays/common/typography'
import {type UsageDialogProps} from './AssetDeleteDialog'

type ConfirmMessageProps = Omit<UsageDialogProps, 'onClose' | 'onDelete'> & {
  hasResults?: boolean
}

const styles = stylex.create({
  warningCard: {
    marginBottom: primitives['--sanity-space-3'],
  },
  warningPadding: {
    padding: {
      default: primitives['--sanity-space-3'],
      [media.media0]: primitives['--sanity-space-3'],
      [media.media1]: primitives['--sanity-space-4'],
    },
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
  },
  warningGrid: {
    gap: {
      default: primitives['--sanity-space-2'],
      [media.media0]: primitives['--sanity-space-3'],
      [media.media1]: primitives['--sanity-space-4'],
    },
  },
  confirmGrid: {
    gap: primitives['--sanity-space-3'],
  },
  confirmPadding: {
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
  messageGap: {
    gap: {
      default: primitives['--sanity-space-3'],
      [media.media0]: primitives['--sanity-space-4'],
    },
  },
  spanTwo: {
    gridColumn: 'span 2',
  },
  spanThree: {
    gridColumn: 'span 3',
  },
  icon: {
    flexShrink: 0,
    margin: '-0.4375rem',
  },
  imageCard: {
    alignSelf: 'center',
    backgroundImage:
      'repeating-conic-gradient(var(--card-bg-color) 0% 25%, var(--card-muted-bg-color) 0% 50%)',
    backgroundSize: '16px 16px',
    display: 'flex',
    gridColumn: 'span 1',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  imageWrapper: {
    height: '100%',
  },
  image: {
    height: 120,
    maxWidth: '100%',
    objectFit: 'contain',
    objectPosition: 'center',
  },
})

function AssetImage({url}: {url: string}) {
  const {t} = useTranslation()

  return (
    <StudioCard border radius={1} xstyle={styles.imageCard}>
      <HStack align="center" justify="center" xstyle={styles.imageWrapper}>
        <img
          {...stylex.props(styles.image)}
          src={`${url}?w=200`}
          alt={t('asset-source.delete-dialog.usage-list.image-preview-alt')}
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </HStack>
    </StudioCard>
  )
}

export const ConfirmMessage = ({asset, assetType, hasResults = false}: ConfirmMessageProps) => {
  const isImage = assetType === 'image'
  const {t} = useTranslation()

  if (hasResults) {
    return (
      <StudioCard
        tone="caution"
        border
        radius={2}
        xstyle={[styles.warningCard, styles.warningPadding]}
      >
        <div {...stylex.props(styles.grid, styles.warningGrid)}>
          <HStack
            align="center"
            xstyle={[styles.messageGap, isImage ? styles.spanTwo : styles.spanThree]}
          >
            <Icon
              color="inherit"
              icon={WarningOutlineIcon}
              size="lg"
              xstyle={[iconSizeStyles.size2, styles.icon]}
            />
            <Text as="div" color="inherit" hasCapsize type="supporting">
              {t(`asset-source.delete-dialog.usage-list.warning-${assetType}-is-in-use`, {
                context: asset.originalFilename ? 'named' : 'unnamed',
                filename: asset.originalFilename,
              })}
            </Text>
          </HStack>
          {isImage && <AssetImage url={asset.url} />}
        </div>
      </StudioCard>
    )
  }

  return (
    <StudioCard xstyle={styles.confirmPadding}>
      <div {...stylex.props(styles.grid, styles.confirmGrid)}>
        <HStack align="center" xstyle={isImage ? styles.spanTwo : styles.spanThree}>
          <Text as="div" color="inherit" hasCapsize type="body">
            <Translate
              t={t}
              i18nKey={`asset-source.delete-dialog.usage-list.confirm-delete-${assetType}`}
              context={asset.originalFilename ? 'named' : 'unnamed'}
              values={{filename: asset.originalFilename}}
            />
          </Text>
        </HStack>
        {isImage && <AssetImage url={asset.url} />}
      </div>
    </StudioCard>
  )
}
