import {Text} from '@astryxdesign/core/Text'
import {type ReleaseDocument} from '@sanity/client'
import {useTelemetry} from '@sanity/telemetry/react'
import * as stylex from '@stylexjs/stylex'

import {IntentButton} from '../../components/IntentButton'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {ReleaseDetailLinkClicked} from '../../releases/__telemetry__/releases.telemetry'
import {ReleaseTitle} from '../../releases/components/ReleaseTitle'
import {RELEASES_INTENT} from '../../releases/plugin'
import {isReleaseDocument} from '../../releases/store/types'
import {getReleaseIdFromReleaseDocumentId} from '../../releases/util/getReleaseIdFromReleaseDocumentId'
import {isDraftPerspective, isPublishedPerspective} from '../../releases/util/util'
import {isAgentBundleName} from '../../store/agent/createAgentBundlesStore'
import {useAgentBundles} from '../../store/agent/useAgentBundles'
import {oversizedButtonStyles} from '../oversizedButtonStyles'
import {type TargetPerspective} from '../types'
import {AnimatedTextWidth} from './AnimatedTextWidth'

const styles = stylex.create({
  link: {
    borderRadius: '9999px',
    maxWidth: 180,
  },
  label: {
    overflow: 'hidden',
    padding: 8,
    userSelect: 'none',
  },
})

const ReleasesLink = ({selectedPerspective}: {selectedPerspective: ReleaseDocument}) => {
  const {t} = useTranslation()
  const telemetry = useTelemetry()

  return (
    <ReleaseTitle
      title={selectedPerspective.metadata?.title}
      fallback={t('release.placeholder-untitled-release')}
    >
      {({displayTitle}) => (
        <IntentButton
          className={stylex.props(oversizedButtonStyles.root, styles.link).className}
          rel="noopener noreferrer"
          intent={RELEASES_INTENT}
          params={{id: getReleaseIdFromReleaseDocumentId(selectedPerspective._id)}}
          onClick={() => telemetry.log(ReleaseDetailLinkClicked, {location: 'navbar_label'})}
          mode="bleed"
          text={displayTitle}
        />
      )}
    </ReleaseTitle>
  )
}

function LabelText({children}: {children: string}) {
  return (
    <div {...stylex.props(styles.label)}>
      <Text as="div" hasCapsize maxLines={1} type="supporting" weight="medium">
        {children}
      </Text>
    </div>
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
        <LabelText>
          {isPublishedPerspective(selectedPerspective)
            ? t('release.chip.published')
            : t('release.chip.global.drafts')}
        </LabelText>
      ) : isReleaseDocument(selectedPerspective) ? (
        <ReleasesLink selectedPerspective={selectedPerspective} />
      ) : (
        <LabelText>
          {isAgentBundleName(selectedPerspective)
            ? t(
                bundles.some((bundle) => bundle.id === selectedPerspective)
                  ? 'version.agent-bundle.proposed-changes'
                  : 'version.agent-bundle.agent-changes',
              )
            : selectedPerspective}
        </LabelText>
      )}
    </AnimatedTextWidth>
  )
}
