import {type ReleaseDocument} from '@sanity/client'
import {InfoOutlineIcon} from '@sanity/icons/InfoOutline'
import {Box, Text, Flex, VStack, Icon, Link} from '@sanity/ui'
import {addDays} from 'date-fns/addDays'
import {format} from 'date-fns/format'
import {useMemo} from 'react'

import {toneProps} from '../../../../ui-components/tones/tones'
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
      openInNewTab
      underlined={false}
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
    <Box {...toneProps('primary')} padding={4} radius={4} data-testid="retention-policy-card">
      <Flex gap={3}>
        <Icon
          size={1}
          icon={InfoOutlineIcon}
          style={{color: 'var(--card-icon-color)', margin: '-0.375rem'}}
        />
        <VStack gap={4}>
          <Text
            size={1}
            weight="semibold"
            as="div"
            trim={true}
            style={{color: 'var(--card-fg-color)'}}
          >
            {state === 'archived' ? tRelease('archive-info.title') : tRelease('publish-info.title')}
          </Text>
          {retentionDays && (
            <Text size={1} tone="suggest" as="div" trim={true}>
              <Translate
                t={tRelease}
                i18nKey="archive-info.description"
                values={{retentionDays, removalDate: removalDate || ''}}
                components={{Link: HistoryExperienceLink}}
              />
            </Text>
          )}
        </VStack>
      </Flex>
    </Box>
  )
}
