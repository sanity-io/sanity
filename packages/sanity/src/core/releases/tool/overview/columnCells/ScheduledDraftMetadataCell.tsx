import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Skeleton} from '@astryxdesign/core/Skeleton'
import {VStack} from '@astryxdesign/core/VStack'
import {InfoOutlineIcon} from '@sanity/icons/InfoOutline'
import * as stylex from '@stylexjs/stylex'

import {Tooltip} from '../../../../../ui-components/tooltip/Tooltip'
import {AvatarSkeleton, UserAvatar} from '../../../../components/userAvatar/UserAvatar'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {getPublishedId} from '../../../../util/draftUtils'
import {releasesLocaleNamespace} from '../../../i18n'
import {ReleaseTime} from '../../components/ReleaseTime'
import {type VisibleColumn} from '../../components/Table/types'
import {usePublishedDocumentType} from '../hooks/usePublishedDocumentType'
import {useReleaseCreator} from '../hooks/useReleaseCreator'
import {useScheduledDraftRowDocument} from '../hooks/useScheduledDraftRowDocument'
import {type TableRelease} from '../ReleasesOverview'

/** The width of the size 1 avatar the history-removed icon takes the place of. */
const AVATAR_SIZE = 25

const layout = stylex.create({
  flexShrink0: {flexShrink: 0},
})

/** Takes the place of the creator's avatar, which is unknown once history has been removed. */
function HistoryRemovedIcon({documentId}: {documentId: string}) {
  const {t} = useTranslation(releasesLocaleNamespace)
  const {documentType: publishedDocumentType} = usePublishedDocumentType(getPublishedId(documentId))

  return (
    <HStack
      align="center"
      justify="center"
      style={{width: AVATAR_SIZE, height: AVATAR_SIZE}}
      xstyle={layout.flexShrink0}
    >
      <Tooltip
        portal
        content={
          publishedDocumentType
            ? t('document-preview.history-unavailable')
            : t('document-preview.history-unavailable.no-published-document')
        }
      >
        <Icon
          icon={InfoOutlineIcon}
          size="md"
          color="secondary"
          data-testid="scheduled-draft-history-unavailable"
        />
      </Tooltip>
    </HStack>
  )
}

export const ScheduledDraftMetadataCell: VisibleColumn<TableRelease>['cell'] = ({
  datum,
  cellProps,
}) => {
  // Skeleton IDs don't start with _.releases
  // so pass undefined in loading cases
  const {createdBy, loading: creatorLoading} = useReleaseCreator(
    datum.isLoading ? undefined : datum._id,
    datum.isLoading,
  )
  const {missingDocument} = useScheduledDraftRowDocument(datum)

  if (datum.isLoading || !datum.metadata) {
    return (
      <HStack align="center" paddingInline={2} paddingBlock={3} {...cellProps}>
        <Skeleton data-ui="Skeleton" height="40px" radius={2} width="150px" />
      </HStack>
    )
  }

  return (
    <HStack align="center" paddingInline={2} paddingBlock={3} {...cellProps}>
      <HStack align="center" gap={3}>
        {creatorLoading && <AvatarSkeleton $size={1} animated />}
        {!creatorLoading && createdBy && <UserAvatar user={createdBy} size={1} />}
        {!creatorLoading && missingDocument?.reason === 'history-removed' && (
          <HistoryRemovedIcon documentId={missingDocument.documentId} />
        )}
        <VStack gap={1}>
          <ReleaseTime release={datum} />
        </VStack>
      </HStack>
    </HStack>
  )
}
