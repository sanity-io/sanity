import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Link} from '@astryxdesign/core/Link'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {type ReleaseDocument} from '@sanity/client'
import {InfoOutlineIcon} from '@sanity/icons/InfoOutline'
import {addDays} from 'date-fns/addDays'
import {format} from 'date-fns/format'
import {useMemo} from 'react'

import {StudioCard} from '../../../astryx'
import {TextWithTone} from '../../../components/textWithTone/TextWithTone'
import {useProjectSubscriptions} from '../../../hooks/useProjectSubscriptions'
import {useTimeZone} from '../../../hooks/useTimeZone'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {Translate} from '../../../i18n/Translate'
import {CONTENT_RELEASES_TIME_ZONE_SCOPE} from '../../../studio/constants'
import {releasesLocaleNamespace} from '../../i18n'

function HistoryExperienceLink({children}: {children?: React.ReactNode}) {
  return (
    <Link
      href="https://www.sanity.io/docs/user-guides/history-experience"
      isExternalLink
      style={{
        color: 'var(--card-link-color)',
      }}
    >
      {children}
    </Link>
  )
}

export function ArchivedReleaseBanner({release}: {release: ReleaseDocument}) {
  const {state} = release
  const {t: tRelease} = useTranslation(releasesLocaleNamespace)
  const {projectSubscriptions} = useProjectSubscriptions()

  const retentionDays = projectSubscriptions?.featureTypes.retention.features[0].attributes
    .maxRetentionDays as number | undefined

  const {utcToCurrentZoneDate} = useTimeZone(CONTENT_RELEASES_TIME_ZONE_SCOPE)
  const removalDate = useMemo(() => {
    if (!retentionDays || !release?._updatedAt) return ''
    const _removalDate = addDays(new Date(release._updatedAt), retentionDays)

    return format(utcToCurrentZoneDate(_removalDate), 'PP')
  }, [retentionDays, release, utcToCurrentZoneDate])

  return (
    <StudioCard padding={4} radius={4} tone="primary" data-testid="retention-policy-card">
      <HStack gap={3}>
        <Icon
          icon={InfoOutlineIcon}
          size="md"
          style={{color: 'var(--card-icon-color)', margin: '-0.375rem'}}
        />
        <VStack gap={5}>
          <Text
            as="div"
            hasCapsize
            type="supporting"
            weight="semibold"
            style={{color: 'var(--card-fg-color)'}}
          >
            {state === 'archived' ? tRelease('archive-info.title') : tRelease('publish-info.title')}
          </Text>
          {retentionDays && (
            <TextWithTone tone="suggest" size={1}>
              <Translate
                t={tRelease}
                i18nKey="archive-info.description"
                values={{retentionDays, removalDate: removalDate || ''}}
                components={{Link: HistoryExperienceLink}}
              />
            </TextWithTone>
          )}
        </VStack>
      </HStack>
    </StudioCard>
  )
}
