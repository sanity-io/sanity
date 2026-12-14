import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {type ReleaseDocument} from '@sanity/client'
import {LockIcon} from '@sanity/icons/Lock'
import * as stylex from '@stylexjs/stylex'
import {memo} from 'react'

import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {useFormatRelativeLocalePublishDate} from '../../../hooks/useFormatRelativeLocalePublishDate'
import {isReleaseScheduledOrScheduling} from '../../../util/util'
import {ReleaseAvatar} from '../../ReleaseAvatar'
import {ReleaseTitle} from '../../ReleaseTitle'

const layout = stylex.create({
  flexBasis0FlexGrow1: {flexBasis: '0%', flexGrow: 1},
})

export const VersionContextMenuItem = memo(function VersionContextMenuItem(props: {
  release: ReleaseDocument
}) {
  const {release} = props
  const {t} = useTranslation()
  const formatPublishDate = useFormatRelativeLocalePublishDate()
  const isScheduled = isReleaseScheduledOrScheduling(release)

  return (
    <HStack align="center" justify="center" gap={3}>
      <ReleaseAvatar padding={2} release={release} />
      <VStack gap={2} xstyle={layout.flexBasis0FlexGrow1}>
        <ReleaseTitle
          title={release.metadata?.title}
          fallback={t('release.placeholder-untitled-release')}
          textProps={{size: 1, weight: 'medium'}}
        />
        <Text as="div" hasCapsize type="supporting" style={{color: 'var(--card-muted-fg-color)'}}>
          {release.metadata.releaseType === 'asap' && <>{t('release.type.asap')}</>}
          {release.metadata.releaseType === 'scheduled' &&
            (release.metadata.intendedPublishAt ? (
              <>{formatPublishDate(release)}</>
            ) : (
              /** should not be allowed to do, but a fall back in case if somehow no date is added */
              <>{t('release.chip.tooltip.unknown-date')}</>
            ))}
          {release.metadata.releaseType === 'undecided' && <>{t('release.type.undecided')}</>}
        </Text>
      </VStack>
      {isScheduled && <LockIcon />}
    </HStack>
  )
})
