import {type ReleaseDocument} from '@sanity/client'
import {useTelemetry} from '@sanity/telemetry/react'
// oxlint-disable-next-line no-restricted-imports -- Bundle Button requires more fine-grained styling than studio button
import {Button} from '@sanity/ui'
import {clsx} from 'clsx'
import {type ComponentProps} from 'react'
import {IntentLink} from 'sanity/router'
import {Box, Text} from 'ui5'

import {useTranslation} from '../../i18n/hooks/useTranslation'
import {ReleaseDetailLinkClicked} from '../../releases/__telemetry__/releases.telemetry'
import {ReleaseTitle} from '../../releases/components/ReleaseTitle'
import {RELEASES_INTENT} from '../../releases/plugin'
import {isReleaseDocument} from '../../releases/store/types'
import {getReleaseIdFromReleaseDocumentId} from '../../releases/util/getReleaseIdFromReleaseDocumentId'
import {isDraftPerspective, isPublishedPerspective} from '../../releases/util/util'
import {isAgentBundleName} from '../../store/agent/createAgentBundlesStore'
import {useAgentBundles} from '../../store/agent/useAgentBundles'
import {oversizedButtonStyle} from '../styles.css'
import {type TargetPerspective} from '../types'
import {AnimatedTextWidth} from './AnimatedTextWidth'

function OversizedButton(props: ComponentProps<typeof IntentLink>) {
  const {className, ...rest} = props
  return <IntentLink {...rest} className={clsx(oversizedButtonStyle, className)} />
}

const ReleasesLink = ({selectedPerspective}: {selectedPerspective: ReleaseDocument}) => {
  const {t} = useTranslation()
  const telemetry = useTelemetry()

  return (
    <ReleaseTitle
      title={selectedPerspective.metadata?.title}
      fallback={t('release.placeholder-untitled-release')}
    >
      {({displayTitle}) => (
        <Button
          as={OversizedButton}
          data-as="a"
          rel="noopener noreferrer"
          intent={RELEASES_INTENT}
          params={{id: getReleaseIdFromReleaseDocumentId(selectedPerspective._id)}}
          onClick={() => telemetry.log(ReleaseDetailLinkClicked, {location: 'navbar_label'})}
          mode="bleed"
          padding={2}
          radius="full"
          style={{maxWidth: '180px'}}
          text={displayTitle}
        />
      )}
    </ReleaseTitle>
  )
}

export function CurrentGlobalPerspectiveLabel({
  selectedPerspective,
}: {
  selectedPerspective: TargetPerspective
}): React.JSX.Element | null {
  const {t} = useTranslation()
  const {bundles} = useAgentBundles()

  return (
    <AnimatedTextWidth
      text={
        isReleaseDocument(selectedPerspective)
          ? selectedPerspective.metadata.title || selectedPerspective._id
          : selectedPerspective
      }
    >
      {isPublishedPerspective(selectedPerspective) || isDraftPerspective(selectedPerspective) ? (
        <Box padding={2} style={{userSelect: 'none', overflow: 'hidden'}}>
          <Text size={1} truncate={1} weight="medium" as="div" trim={true}>
            {isPublishedPerspective(selectedPerspective)
              ? t('release.chip.published')
              : t('release.chip.global.drafts')}
          </Text>
        </Box>
      ) : isReleaseDocument(selectedPerspective) ? (
        <ReleasesLink selectedPerspective={selectedPerspective} />
      ) : (
        <Box padding={2} style={{userSelect: 'none', overflow: 'hidden'}}>
          <Text size={1} truncate={1} weight="medium" as="div" trim={true}>
            {isAgentBundleName(selectedPerspective)
              ? t(
                  bundles.some((bundle) => bundle.id === selectedPerspective)
                    ? 'version.agent-bundle.proposed-changes'
                    : 'version.agent-bundle.agent-changes',
                )
              : selectedPerspective}
          </Text>
        </Box>
      )}
    </AnimatedTextWidth>
  )
}
