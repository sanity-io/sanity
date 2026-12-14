import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {type ReleaseDocument} from '@sanity/client'

import {StudioCard} from '../../../../astryx'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {ReleaseAvatar} from '../../../components/ReleaseAvatar'
import {ReleaseTitle} from '../../../components/ReleaseTitle'
import {ReleaseTime} from '../ReleaseTime'

export function ReleasePreviewCard({release}: {release: ReleaseDocument}) {
  const {t} = useTranslation()

  return (
    <StudioCard padding={1} border radius={2}>
      <HStack gap={3} padding={3}>
        <ReleaseAvatar release={release} padding={0} />
        <VStack gap={2}>
          <ReleaseTitle
            title={release.metadata.title}
            fallback={t('release.placeholder-untitled-release')}
            textProps={{weight: 'medium', size: 1}}
          />
          <Text as="div" hasCapsize type="supporting" color="secondary">
            <ReleaseTime release={release} />
          </Text>
        </VStack>
      </HStack>
    </StudioCard>
  )
}
