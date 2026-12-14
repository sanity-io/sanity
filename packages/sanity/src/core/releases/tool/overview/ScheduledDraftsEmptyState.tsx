import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import * as stylex from '@stylexjs/stylex'

import {Button} from '../../../../ui-components/button/Button'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {useSingleDocReleaseEnabled} from '../../../singleDocRelease/context/SingleDocReleaseEnabledProvider'
import {singleDocReleaseNamespace} from '../../../singleDocRelease/i18n'
import {ReleaseIllustration} from '../resources/ReleaseIllustration'

const layout = stylex.create({
  flexBasis0FlexGrow1: {flexBasis: '0%', flexGrow: 1},
})

export const ScheduledDraftsEmptyState = () => {
  // oxlint-disable-next-line @repo/i18n/no-plugin-namespace-outside-plugin -- only rendered in the scheduled drafts view of the releases tool, which getInitialCardinalityView limits to studios with scheduledDrafts.enabled, ie with the singleDocRelease plugin loaded
  const {t} = useTranslation(singleDocReleaseNamespace)
  const {mode} = useSingleDocReleaseEnabled()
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
          {t('empty-state.title')}
        </Text>
        <Text as="div" hasCapsize type="supporting" color="secondary" justify="center">
          {t('empty-state.description')}
        </Text>

        <Button
          as="a"
          href="https://www.sanity.io/docs/studio/scheduled-drafts-user-guide"
          target="_blank"
          mode="ghost"
          text={t('empty-state.action.documentation')}
        />
      </VStack>
    </VStack>
  )
}
