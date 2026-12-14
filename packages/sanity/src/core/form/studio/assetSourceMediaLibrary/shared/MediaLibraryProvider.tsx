import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {ErrorOutlineIcon} from '@sanity/icons/ErrorOutline'
import * as stylex from '@stylexjs/stylex'
import {useCallback, useState} from 'react'
import {MediaLibraryIdsContext} from 'sanity/_singletons'

import {ErrorBoundary} from '../../../../../ui-components/errorBoundary/ErrorBoundary'
import {StudioCard} from '../../../../astryx'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {iconSizeStyles, mutedStyles} from '../../../inputs/arrays/common/typography'
import {EnsureMediaLibrary} from './EnsureMediaLibrary'

const styles = stylex.create({
  icon: {
    margin: '-0.375rem',
  },
})

/** @internal */
export type MediaLibraryIds = {
  libraryId: string
  organizationId: string
}

// Cache for fetched Media Library IDs.
const cachedMediaLibraryIdsMap = new Map<string, MediaLibraryIds>()

/** @internal */
export function MediaLibraryProvider({
  projectId,
  libraryId: libraryIdProp,
  children,
}: {
  projectId: string
  libraryId?: string | null
  children: React.ReactNode
}) {
  const [mediaLibraryIds, setMediaLibraryIds] = useState<MediaLibraryIds | null>(
    () =>
      (projectId && cachedMediaLibraryIdsMap.get(projectId)) ||
      (libraryIdProp && cachedMediaLibraryIdsMap.get(projectId)) ||
      null,
  )

  const [unexpectedError, setUnexpectedError] = useState<Error | null>(null)
  const {t} = useTranslation()

  const handleSetMediaLibraryIds = useCallback(
    (fetchedMediaLibraryIds: MediaLibraryIds) => {
      setMediaLibraryIds(fetchedMediaLibraryIds)
      // Write to cache
      if (projectId) {
        cachedMediaLibraryIdsMap.set(projectId, fetchedMediaLibraryIds)
      }
      cachedMediaLibraryIdsMap.set(fetchedMediaLibraryIds.libraryId, fetchedMediaLibraryIds)
    },
    [projectId],
  )

  const handleUnexpectedMediaLibraryError = useCallback(
    ({error, info}: {error: Error; info: React.ErrorInfo}) => {
      console.error(error, info)
      setUnexpectedError(error)
    },
    [],
  )

  if (unexpectedError) {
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
          <VStack gap={5} data-testid="MEDIA_LIBRARY_ERROR_UNEXPECTED">
            <Text as="div" color="inherit" hasCapsize type="label" weight="semibold">
              {unexpectedError.message ||
                t('asset-sources.media-library.error.library-could-not-be-resolved')}
            </Text>
          </VStack>
        </HStack>
      </StudioCard>
    )
  }

  return (
    <MediaLibraryIdsContext.Provider value={mediaLibraryIds}>
      <ErrorBoundary onCatch={handleUnexpectedMediaLibraryError}>
        {mediaLibraryIds ? (
          children
        ) : (
          <EnsureMediaLibrary
            mediaLibraryInfo={
              libraryIdProp
                ? {from: 'library', libraryId: libraryIdProp}
                : {from: 'project', projectId}
            }
            onSetMediaLibraryIds={handleSetMediaLibraryIds}
          />
        )}
      </ErrorBoundary>
    </MediaLibraryIdsContext.Provider>
  )
}
