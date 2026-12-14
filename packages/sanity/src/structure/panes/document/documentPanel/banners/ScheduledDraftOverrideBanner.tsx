import {Text} from '@astryxdesign/core/Text'
import {type SanityDocument} from '@sanity/client'
import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import {Translate, useTranslation} from 'sanity/i18n'

import {useScheduledDraftDocument} from '../../../../../core/singleDocRelease/hooks/useScheduledDraftDocument'
import {getPublishedId} from '../../../../../core/util/draftUtils'
import {structureLocaleNamespace} from '../../../../i18n'
import {Banner} from './Banner'

interface ScheduledDraftOverrideBannerProps {
  releaseId: string
  draftDocument: Partial<SanityDocument> | null
}

export function ScheduledDraftOverrideBanner({
  releaseId,
  draftDocument,
}: ScheduledDraftOverrideBannerProps): React.JSX.Element | null {
  const {t} = useTranslation(structureLocaleNamespace)
  const {firstDocument: scheduledDraftDocument} = useScheduledDraftDocument(releaseId)

  const draftPublishedId = draftDocument?._id ? getPublishedId(draftDocument._id) : null
  const scheduledPublishedId = scheduledDraftDocument?._id
    ? getPublishedId(scheduledDraftDocument._id)
    : null

  const draftRev = draftDocument?._rev
  const scheduledBaseRev = scheduledDraftDocument?._system?.base?.rev

  const publishedDocumentsMatch = draftPublishedId === scheduledPublishedId
  const baseRevisionsDiffer = !draftRev || !scheduledBaseRev || draftRev !== scheduledBaseRev

  if (!publishedDocumentsMatch || !baseRevisionsDiffer) {
    return null
  }

  return (
    <Banner
      tone="caution"
      icon={WarningOutlineIcon}
      content={
        <Text type="supporting" color="inherit" as="div" hasCapsize>
          <Translate t={t} i18nKey="banners.scheduled-draft-override-banner.text" />
        </Text>
      }
    />
  )
}
