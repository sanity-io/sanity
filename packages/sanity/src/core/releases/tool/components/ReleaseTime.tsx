import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {LockIcon} from '@sanity/icons/Lock'
import * as stylex from '@stylexjs/stylex'

import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {useReleaseTime} from '../../hooks/useReleaseTime'
import {releasesLocaleNamespace} from '../../i18n'
import {ARCHIVED_RELEASE_STATES} from '../../util/const'
import {isReleaseScheduledOrScheduling} from '../../util/util'
import {type TableRelease} from '../overview/ReleasesOverview'

const layout = stylex.create({
  paddingBlock4: {paddingBlock: 4},
})

export const ReleaseTime: React.FC<{release: TableRelease}> = ({release}) => {
  const {t} = useTranslation()
  const {t: tRelease} = useTranslation(releasesLocaleNamespace)
  const getReleaseTime = useReleaseTime()

  const {metadata} = release

  if (metadata.releaseType === 'asap') {
    return (
      <Text as="div" hasCapsize type="supporting" weight="medium" color="secondary">
        {t('release.type.asap')}
      </Text>
    )
  }
  if (metadata.releaseType === 'undecided') {
    return (
      <Text
        as="div"
        hasCapsize
        type="supporting"
        weight="medium"
        color="secondary"
        style={{opacity: 0.5}}
      >
        {t('release.type.undecided')}
      </Text>
    )
  }

  // For scheduled releases:

  const isScheduledOrScheduling = isReleaseScheduledOrScheduling(release)
  const isInArchivedView = ARCHIVED_RELEASE_STATES.includes(release.state)

  return (
    <HStack align="center" gap={1} wrap="wrap">
      {isScheduledOrScheduling && (
        <div {...stylex.props(layout.paddingBlock4)}>
          <Icon
            icon={LockIcon}
            size="md"
            color="secondary"
            style={{margin: '-0.375rem'}}
            data-testid="release-lock-icon"
          />
        </div>
      )}
      {!isInArchivedView && (
        <>
          <div {...stylex.props(layout.paddingBlock4)}>
            <Text as="div" hasCapsize type="supporting" color="secondary">
              {isScheduledOrScheduling ? tRelease('time.scheduled') : tRelease('time.estimated')}
            </Text>
          </div>
          <div {...stylex.props(layout.paddingBlock4)}>
            <Text as="div" hasCapsize type="supporting" color="secondary">
              {'·'}
            </Text>
          </div>
        </>
      )}
      <div {...stylex.props(layout.paddingBlock4)}>
        <Text as="div" hasCapsize type="supporting" weight="medium">
          {getReleaseTime(release)}
        </Text>
      </div>
    </HStack>
  )
}
