import {type ReleaseDocument} from '@sanity/client'
import {useTelemetry} from '@sanity/telemetry/react'
import {Text, Box} from '@sanity/ui'
import {clsx} from 'clsx'
import {IntentLink} from 'sanity/router'

import {Button} from '../../../ui-components/button/Button'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {ReleaseDetailLinkClicked} from '../../releases/__telemetry__/releases.telemetry'
import {ReleaseTitle} from '../../releases/components/ReleaseTitle'
import {RELEASES_INTENT} from '../../releases/plugin'
import {isReleaseDocument} from '../../releases/store/types'
import {getReleaseIdFromReleaseDocumentId} from '../../releases/util/getReleaseIdFromReleaseDocumentId'
import {isDraftPerspective, isPublishedPerspective} from '../../releases/util/util'
import {isAgentBundleName} from '../../store/agent/createAgentBundlesStore'
import {useAgentBundles} from '../../store/agent/useAgentBundles'
import {oversizedButton, truncatingButtonLabel} from '../styles.css'
import {type TargetPerspective} from '../types'
import {AnimatedTextWidth} from './AnimatedTextWidth'

function ReleasesLinkButton({displayTitle, releaseId}: {displayTitle: string; releaseId: string}) {
  const telemetry = useTelemetry()
  // The studio button types the props of an HTML button, which an `IntentLink` has more of
  const intentLinkProps = {intent: RELEASES_INTENT, params: {id: releaseId}}

  return (
    <Button
      {...intentLinkProps}
      as={IntentLink}
      className={clsx(oversizedButton, truncatingButtonLabel)}
      data-as="a"
      mode="bleed"
      onClick={() => telemetry.log(ReleaseDetailLinkClicked, {location: 'navbar_label'})}
      radius="full"
      rel="noopener noreferrer"
      style={{maxWidth: '180px'}}
      text={displayTitle}
    />
  )
}

const ReleasesLink = ({selectedPerspective}: {selectedPerspective: ReleaseDocument}) => {
  const {t} = useTranslation()

  return (
    <ReleaseTitle
      title={selectedPerspective.metadata?.title}
      fallback={t('release.placeholder-untitled-release')}
    >
      {({displayTitle}) => (
        <ReleasesLinkButton
          displayTitle={displayTitle}
          releaseId={getReleaseIdFromReleaseDocumentId(selectedPerspective._id)}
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
