import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {ErrorOutlineIcon} from '@sanity/icons/ErrorOutline'
import * as stylex from '@stylexjs/stylex'
import {useEffect} from 'react'

import {StudioCard} from '../../../../astryx'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {iconSizeStyles, mutedStyles} from '../../../inputs/arrays/common/typography'
import {
  useEnsureMediaLibrary,
  type useEnsureMediaLibraryProps,
} from '../hooks/useEnsureMediaLibrary'
import {type MediaLibraryIds} from './MediaLibraryProvider'

const styles = stylex.create({
  icon: {
    flexShrink: 0,
    margin: '-0.375rem',
  },
})

export function EnsureMediaLibrary(props: {
  mediaLibraryInfo: useEnsureMediaLibraryProps
  onSetMediaLibraryIds: (ids: MediaLibraryIds) => void
}) {
  const {onSetMediaLibraryIds} = props
  const {t} = useTranslation()
  const {id, organizationId, status, error} = useEnsureMediaLibrary(props.mediaLibraryInfo)

  useEffect(() => {
    if (status === 'active' && id && organizationId) {
      onSetMediaLibraryIds({libraryId: id, organizationId})
    }
  }, [id, onSetMediaLibraryIds, organizationId, status])

  if (status === 'inactive') {
    return (
      <StudioCard padding={4} radius={4} tone="caution" data-testid="media-library-absent-warning">
        <HStack gap={3}>
          <Icon
            color="inherit"
            icon={ErrorOutlineIcon}
            size="md"
            xstyle={[iconSizeStyles.size1, mutedStyles.text, styles.icon]}
          />
          <Text as="div" color="inherit" hasCapsize type="label" weight="semibold">
            {t('asset-sources.media-library.error.no-media-library-provisioned')}
          </Text>
        </HStack>
      </StudioCard>
    )
  }

  if (status === 'error' && error) {
    const errorCodeTestId = error.code
    return (
      <StudioCard
        padding={4}
        radius={4}
        tone="critical"
        data-testid="media-library-provision-error"
      >
        <HStack gap={3}>
          <Icon
            color="inherit"
            icon={ErrorOutlineIcon}
            size="md"
            xstyle={[iconSizeStyles.size1, mutedStyles.text, styles.icon]}
          />
          <VStack gap={5} data-testid={errorCodeTestId}>
            <Text as="div" color="inherit" hasCapsize type="label" weight="semibold">
              {error.message ||
                t('asset-sources.media-library.error.library-could-not-be-resolved')}
            </Text>
          </VStack>
        </HStack>
      </StudioCard>
    )
  }

  return null
}
