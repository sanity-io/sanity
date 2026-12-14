import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import * as stylex from '@stylexjs/stylex'

import {Button} from '../../../../ui-components/button/Button'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {useReleasesUpsell} from '../../contexts/upsell/useReleasesUpsell'
import {releasesLocaleNamespace} from '../../i18n'
import {ReleaseIllustration} from '../resources/ReleaseIllustration'

const layout = stylex.create({
  flexBasis0FlexGrow1: {flexBasis: '0%', flexGrow: 1},
})

interface ReleasesEmptyStateProps {
  createReleaseButton?: React.ReactNode
}

export const ReleasesEmptyState = ({createReleaseButton}: ReleasesEmptyStateProps) => {
  const {t} = useTranslation(releasesLocaleNamespace)
  const {mode} = useReleasesUpsell()

  if (mode === 'upsell') {
    return null
  }

  return (
    <VStack align="center" justify="center" xstyle={layout.flexBasis0FlexGrow1}>
      <VStack align="center" gap={3} style={{maxWidth: '300px'}}>
        <ReleaseIllustration />
        <Text
          as="h1"
          hasCapsize
          type="supporting"
          weight="semibold"
          data-testid="no-releases-info-text"
        >
          {t('overview.title')}
        </Text>
        <Text as="div" hasCapsize type="supporting" color="secondary" justify="center">
          {t('overview.description')}
        </Text>
        <HStack wrap="wrap" gap={2}>
          {createReleaseButton}
          <Button
            as="a"
            href="https://www.sanity.io/docs/content-releases"
            target="_blank"
            mode="ghost"
            text={t('overview.action.documentation')}
          />
        </HStack>
      </VStack>
    </VStack>
  )
}
