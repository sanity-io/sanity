import {Badge} from '@astryxdesign/core/Badge'
import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {isImageSource} from '@sanity/asset-utils'
import {AccessDeniedIcon} from '@sanity/icons/AccessDenied'
import {HelpCircleIcon} from '@sanity/icons/HelpCircle'
import {LaunchIcon} from '@sanity/icons/Launch'
import {createImageUrlBuilder} from '@sanity/image-url'
import {type GlobalDocumentReferenceType, type PreviewValue} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {isValidElement as reactIsValidElement, useMemo} from 'react'

import {Tooltip} from '../../../../ui-components/tooltip/Tooltip'
import {DefaultPreview} from '../../../components/previews/general/DefaultPreview'
import {type PreviewMediaDimensions} from '../../../components/previews/types'
import {type FIXME} from '../../../FIXME'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {type DocumentAvailability} from '../../../preview/types'
import {iconSizeStyles, mutedStyles} from '../arrays/common/typography'
import {resolveProjectDataset} from './utils/resolveProjectDataset'

const styles = stylex.create({
  // this is a hack to avoid layout jumps while previews are loading
  // or the message is not tall enough to fill the card
  // there's probably better ways of solving this
  previewFlex: {
    flexBasis: '0%',
    flexGrow: 1,
    minHeight: '36px',
    minWidth: 0,
  },
  grow: {
    flexBasis: '0%',
    flexGrow: 1,
    minWidth: 0,
  },
  unavailable: {
    paddingBlock: primitives['--sanity-space-2'],
  },
  labels: {
    paddingInlineStart: primitives['--sanity-space-3'],
  },
  labelsEnd: {
    paddingInlineEnd: primitives['--sanity-space-1'],
  },
  icon: {
    margin: '-0.4375rem',
  },
  smallIcon: {
    margin: '-0.375rem',
  },
})

/**
 * Used to preview a referenced type
 * Takes the reference type as props
 *
 * @internal
 */
export function GlobalDocumentReferencePreview(props: {
  availability: DocumentAvailability | null
  id: string
  hasStudioUrl?: boolean
  showStudioUrlIcon?: boolean
  preview: {published: PreviewValue | undefined}
  resourceType: string
  resourceId: string
  refType?: GlobalDocumentReferenceType
  showTypeLabel: boolean
}): React.JSX.Element {
  const {
    refType,
    showStudioUrlIcon,
    hasStudioUrl,
    showTypeLabel,
    availability,
    preview,
    id,
    resourceType,
    resourceId,
  } = props
  const notFound = availability?.reason === 'NOT_FOUND'
  const insufficientPermissions = availability?.reason === 'PERMISSION_DENIED'

  const previewMedia = preview.published?.media
  const {t} = useTranslation()

  const media = useMemo(() => {
    if (previewMedia) {
      const isValidImageAsset =
        typeof (previewMedia as FIXME)?.asset !== 'undefined' && isImageSource(previewMedia)
      const isValidElement = reactIsValidElement(previewMedia)

      if (!isValidImageAsset && !isValidElement) {
        return null
      }

      return function MediaPreview({dimensions}: {dimensions: PreviewMediaDimensions}) {
        const projectDataset = resolveProjectDataset(resourceType, resourceId)
        if (!projectDataset) return null

        return isValidElement ? (
          previewMedia
        ) : (
          <img
            src={createImageUrlBuilder(projectDataset)
              .image(previewMedia as FIXME)
              .withOptions(dimensions)
              .url()}
            alt={t('inputs.reference.image-preview-alt-text')}
            referrerPolicy="strict-origin-when-cross-origin"
          />
        )
      }
    }
    if (!refType?.icon) return null
    const RefTypeIcon = refType.icon
    return <RefTypeIcon />
  }, [previewMedia, resourceType, resourceId, refType?.icon, t])

  return (
    <HStack align="center" justify="center" xstyle={styles.previewFlex} data-testid="preview">
      {availability?.available ? (
        <div {...stylex.props(styles.grow)}>
          <DefaultPreview
            title={preview.published?.title}
            subtitle={preview.published?.subtitle}
            media={media || false}
          />
        </div>
      ) : (
        <div {...stylex.props(styles.grow)}>
          <HStack align="center">
            <div {...stylex.props(styles.grow, styles.unavailable)}>
              <Text display="block" hasCapsize xstyle={mutedStyles.text}>
                {t('inputs.reference.error.document-unavailable-title')}
              </Text>
            </div>
          </HStack>
        </div>
      )}

      <div {...stylex.props(styles.labels)}>
        <HStack align="center" gap={5}>
          {refType && showTypeLabel && <Badge label={refType.title || refType.type} />}

          {(insufficientPermissions || notFound) && (
            <div>
              <Tooltip
                portal
                content={t(
                  notFound
                    ? 'inputs.reference.referenced-document-does-not-exist'
                    : 'inputs.reference.referenced-document-insufficient-permissions',
                  {documentId: id},
                )}
              >
                <Icon
                  icon={insufficientPermissions ? AccessDeniedIcon : HelpCircleIcon}
                  size="md"
                  xstyle={[iconSizeStyles.size2, mutedStyles.text, styles.icon]}
                />
              </Tooltip>
            </div>
          )}

          {!(notFound || insufficientPermissions) && showStudioUrlIcon && (
            <div>
              <Tooltip
                portal
                content={t(
                  hasStudioUrl
                    ? 'inputs.reference.document-opens-in-new-tab'
                    : 'input.reference.document-cannot-be-opened.failed-to-resolve-url',
                )}
              >
                <Icon
                  icon={LaunchIcon}
                  size="md"
                  xstyle={[
                    iconSizeStyles.size1,
                    !hasStudioUrl && mutedStyles.text,
                    styles.smallIcon,
                  ]}
                />
              </Tooltip>
            </div>
          )}
        </HStack>
      </div>
    </HStack>
  )
}
